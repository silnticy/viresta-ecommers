import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { rupiah, SHIPPING_FEE, FREE_SHIPPING_MIN } from "@/lib/format";
import { ProductImage } from "@/components/customer/ProductCard";
import { CartQty } from "@/components/customer/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Keranjang" };

export default async function CartPage() {
  const user = await requireUser();
  const items = await db.cartItem.findMany({ where: { cart: { userId: user.id } }, include: { product: { include: { category: { select: { emoji: true } } } } }, orderBy: { id: "asc" } });
  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const shipping = items.length === 0 ? 0 : subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
  const problem = items.some((i) => !i.product.isActive || i.quantity > i.product.stock);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-brand-900">Keranjang Belanja</h1>
      {items.length === 0 ? (
        <div className="card text-center"><p className="mb-4 text-neutral-500">Keranjang Anda kosong.</p><Link href="/shop" className="btn">Mulai Belanja</Link></div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {items.map((i) => (
              <div key={i.id} className="card flex items-center gap-4">
                <ProductImage p={i.product} className="h-20 w-20 shrink-0 rounded-xl text-3xl" />
                <div className="flex-1"><Link href={`/product/${i.product.slug}`} className="font-semibold hover:text-brand-700">{i.product.name}</Link><p className="text-sm text-neutral-500">{rupiah(i.product.price)} / {i.product.unit}</p>{i.quantity > i.product.stock && <p className="text-xs text-red-600">Stok tersisa {i.product.stock}</p>}</div>
                <div className="space-y-1 text-right"><CartQty itemId={i.id} qty={i.quantity} max={i.product.stock} /><p className="font-bold text-brand-800">{rupiah(i.product.price * i.quantity)}</p></div>
              </div>
            ))}
          </div>
          <aside className="card h-fit space-y-3">
            <h2 className="text-lg font-bold">Ringkasan</h2>
            <div className="flex justify-between text-sm"><span>Subtotal</span><span>{rupiah(subtotal)}</span></div>
            <div className="flex justify-between text-sm"><span>Ongkir</span><span>{shipping === 0 ? "Gratis" : rupiah(shipping)}</span></div>
            <div className="flex justify-between border-t pt-3 text-lg font-bold text-brand-800"><span>Total</span><span>{rupiah(subtotal + shipping)}</span></div>
            {problem ? <p className="text-sm text-red-600">Sesuaikan jumlah/hapus produk yang stoknya tidak cukup.</p> : <Link href="/checkout" className="btn w-full">Lanjut ke Checkout</Link>}
          </aside>
        </div>
      )}
    </div>
  );
}
