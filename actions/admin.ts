"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { deleteImage, saveImage } from "@/lib/upload";
import { slugify } from "@/lib/format";
import { bannerSchema, categorySchema, productSchema, settingsSchema } from "@/lib/validators";
import type { ActionState } from "@/types";

const bool = (fd: FormData, k: string) => fd.get(k) === "on";
const fail = (e: unknown): ActionState => ({ error: e instanceof Error ? e.message : "Terjadi kesalahan" });

async function uniqueSlug(table: "product" | "category", base: string, exceptId?: string) {
  let s = slugify(base) || "item", n = 1, cand = s;
  for (;;) {
    const row = table === "product" ? await db.product.findUnique({ where: { slug: cand } }) : await db.category.findUnique({ where: { slug: cand } });
    if (!row || row.id === exceptId) return cand;
    cand = `${s}-${++n}`;
  }
}

export async function saveProductAction(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const p = productSchema.safeParse({ ...Object.fromEntries(fd), isActive: bool(fd, "isActive") });
  if (!p.success) return { error: p.error.issues[0].message };
  const existing = id ? await db.product.findUnique({ where: { id }, select: { image: true } }) : null;
  let image: string | null = null;
  try {
    image = await saveImage(fd.get("image"), "products");
    const { oldPrice, ...rest } = p.data;
    const data = { ...rest, oldPrice: oldPrice && oldPrice > 0 ? oldPrice : null, ...(image ? { image } : {}) };
    if (id) await db.product.update({ where: { id }, data: { ...data, slug: await uniqueSlug("product", rest.name, id) } });
    else await db.product.create({ data: { ...data, slug: await uniqueSlug("product", rest.name) } });
  } catch (e) {
    if (image) await deleteImage(image);
    return fail(e);
  }
  if (image && existing?.image) await deleteImage(existing.image);
  revalidatePath("/", "layout");
  return { ok: "Produk disimpan" };
}

export async function deleteProductAction(id: string) {
  await requireAdmin();
  const product = await db.product.findUnique({ where: { id }, select: { image: true } });
  const used = await db.orderItem.count({ where: { productId: id } });
  if (used > 0) await db.product.update({ where: { id }, data: { isActive: false } }); // arsipkan agar riwayat tetap utuh
  else {
    await db.product.delete({ where: { id } });
    await deleteImage(product?.image);
  }
  revalidatePath("/", "layout");
}

export async function saveCategoryAction(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const p = categorySchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  try {
    const data = { ...p.data, description: p.data.description || null };
    if (id) await db.category.update({ where: { id }, data: { ...data, slug: await uniqueSlug("category", p.data.name, id) } });
    else await db.category.create({ data: { ...data, slug: await uniqueSlug("category", p.data.name) } });
  } catch (e) { return fail(e); }
  revalidatePath("/", "layout");
  return { ok: "Kategori disimpan" };
}

export async function deleteCategoryAction(id: string) {
  await requireAdmin();
  if ((await db.product.count({ where: { categoryId: id } })) > 0) return;
  await db.category.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function saveBannerAction(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const p = bannerSchema.safeParse({ ...Object.fromEntries(fd), isActive: bool(fd, "isActive") });
  if (!p.success) return { error: p.error.issues[0].message };
  try {
    const image = await saveImage(fd.get("image"), "banners");
    if (!id && !image) return { error: "Gambar banner wajib diunggah" };
    if (id) await db.banner.update({ where: { id }, data: { ...p.data, ...(image ? { image } : {}) } });
    else await db.banner.create({ data: { ...p.data, image: image! } });
  } catch (e) { return fail(e); }
  revalidatePath("/", "layout");
  return { ok: "Banner disimpan" };
}

export async function deleteBannerAction(id: string) {
  await requireAdmin();
  await db.banner.delete({ where: { id } });
  revalidatePath("/", "layout");
}

const FLOW: Record<string, string[]> = { PENDING: ["PROCESSING", "CANCELLED"], PROCESSING: ["SHIPPED", "CANCELLED"], SHIPPED: ["COMPLETED"], COMPLETED: [], CANCELLED: [] };

export async function updateOrderStatusAction(orderId: string, status: string) {
  await requireAdmin();
  await db.$transaction(async (tx) => {
    const o = await tx.order.findUnique({ where: { id: orderId }, include: { items: true, payment: true } });
    if (!o || !FLOW[o.status]?.includes(status)) return;
    if (status === "PROCESSING" && o.payment?.status !== "PAID") return; // wajib terverifikasi dulu
    if (status === "CANCELLED") for (const i of o.items) if (i.productId) await tx.product.update({ where: { id: i.productId }, data: { stock: { increment: i.quantity }, sold: { decrement: i.quantity } } });
    await tx.order.update({ where: { id: orderId }, data: { status } });
  });
  revalidatePath("/admin", "layout");
}

export async function verifyPaymentAction(paymentId: string, decision: "PAID" | "REJECTED", note?: string) {
  await requireAdmin();
  const pay = await db.payment.findUnique({ where: { id: paymentId } });
  if (!pay || pay.status !== "WAITING_VERIFICATION") return;
  await db.payment.update({ where: { id: paymentId }, data: { status: decision, adminNote: note || null, paidAt: decision === "PAID" ? new Date() : null } });
  revalidatePath("/admin", "layout");
}

export async function saveSettingsAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const p = settingsSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  await db.$transaction(Object.entries(p.data).map(([key, value]) => db.setting.upsert({ where: { key }, update: { value }, create: { key, value } })));
  revalidatePath("/", "layout");
  return { ok: "Pengaturan disimpan" };
}
