"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";

async function getCartId(userId: string) {
  const c = await db.cart.upsert({ where: { userId }, update: {}, create: { userId } });
  return c.id;
}

export async function addToCartAction(productId: string, qty = 1) {
  const user = await getUser();
  if (!user) redirect("/login?next=/cart");
  const q = Math.max(1, Math.min(99, Math.floor(qty)));
  const product = await db.product.findFirst({ where: { id: productId, isActive: true } });
  if (!product) return { error: "Produk tidak tersedia" };
  const cartId = await getCartId(user.id);
  const existing = await db.cartItem.findUnique({ where: { cartId_productId: { cartId, productId } } });
  const next = (existing?.quantity ?? 0) + q;
  if (next > product.stock) return { error: `Stok tersisa ${product.stock}` };
  await db.cartItem.upsert({ where: { cartId_productId: { cartId, productId } }, update: { quantity: next }, create: { cartId, productId, quantity: q } });
  revalidatePath("/", "layout");
  return { ok: "Ditambahkan ke keranjang" };
}

export async function setCartQtyAction(itemId: string, qty: number) {
  const user = await getUser();
  if (!user) redirect("/login");
  const item = await db.cartItem.findFirst({ where: { id: itemId, cart: { userId: user.id } }, include: { product: true } });
  if (!item) return;
  if (qty <= 0) await db.cartItem.delete({ where: { id: itemId } });
  else await db.cartItem.update({ where: { id: itemId }, data: { quantity: Math.min(Math.floor(qty), item.product.stock) } });
  revalidatePath("/", "layout");
}
