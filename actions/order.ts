"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validators";
import { FREE_SHIPPING_MIN, SHIPPING_FEE } from "@/lib/format";
import { deleteImage, savePaymentProof } from "@/lib/upload";
import type { ActionState } from "@/types";

export async function placeOrderAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireUser();
  const p = checkoutSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;

  let orderId: string;
  try {
    orderId = await db.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({ where: { userId: user.id }, include: { items: { include: { product: true } } } });
      if (!cart || cart.items.length === 0) throw new Error("Keranjang kosong");
      let subtotal = 0;
      for (const it of cart.items) {
        // harga selalu dari database, bukan dari klien
        if (!it.product.isActive) throw new Error(`${it.product.name} tidak tersedia`);
        // update atomik: gagal jika stok tidak cukup
        const r = await tx.product.updateMany({ where: { id: it.productId, stock: { gte: it.quantity } }, data: { stock: { decrement: it.quantity }, sold: { increment: it.quantity } } });
        if (r.count === 0) throw new Error(`Stok ${it.product.name} tidak mencukupi`);
        subtotal += it.product.price * it.quantity;
      }
      const shipping = subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
      const address = await tx.address.create({ data: { userId: user.id, label: "Checkout", recipient: d.shipName, phone: d.shipPhone, street: d.street, city: d.city, province: d.province, postal: d.postal } });
      const code = "VRS-" + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 100).toString().padStart(2, "0");
      const order = await tx.order.create({ data: {
        code, userId: user.id, addressId: address.id, shipName: d.shipName, shipPhone: d.shipPhone,
        shipAddress: `${d.street}, ${d.city}, ${d.province} ${d.postal}`, subtotal, shipping, total: subtotal + shipping, note: d.note || null,
        items: { create: cart.items.map((i) => ({ productId: i.productId, name: i.product.name, price: i.product.price, quantity: i.quantity })) },
        payment: { create: { amount: subtotal + shipping } },
      } });
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return order.id;
    });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Gagal membuat pesanan" };
  }
  revalidatePath("/", "layout");
  redirect(`/orders/${orderId}`);
}

export async function uploadProofAction(orderId: string, _: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireUser();
  const order = await db.order.findFirst({ where: { id: orderId, userId: user.id }, include: { payment: true } });
  if (!order?.payment) return { error: "Pesanan tidak ditemukan" };
  if (order.status === "CANCELLED") return { error: "Pesanan sudah dibatalkan" };
  if (order.payment.status === "PAID") return { error: "Pembayaran sudah terverifikasi" };
  let proof: string | null = null;
  try {
    proof = await savePaymentProof(fd.get("proof"));
    if (!proof) return { error: "Pilih file bukti pembayaran" };
    const oldProof = order.payment.proofUrl;
    await db.payment.update({ where: { id: order.payment.id }, data: { proofUrl: proof, status: "WAITING_VERIFICATION", adminNote: null } });
    if (oldProof && oldProof !== proof) await deleteImage(oldProof);
  } catch (e) {
    if (proof) await deleteImage(proof);
    return { error: e instanceof Error ? e.message : "Upload gagal" };
  }
  revalidatePath(`/orders/${orderId}`);
  return { ok: "Bukti terkirim. Menunggu verifikasi admin." };
}

export async function cancelOrderAction(orderId: string) {
  const user = await requireUser();
  await db.$transaction(async (tx) => {
    const o = await tx.order.findFirst({ where: { id: orderId, userId: user.id }, include: { items: true, payment: true } });
    if (!o || o.status !== "PENDING" || o.payment?.status === "PAID") return;
    for (const i of o.items) if (i.productId) await tx.product.update({ where: { id: i.productId }, data: { stock: { increment: i.quantity }, sold: { decrement: i.quantity } } });
    await tx.order.update({ where: { id: o.id }, data: { status: "CANCELLED" } });
  });
  revalidatePath(`/orders/${orderId}`);
}
