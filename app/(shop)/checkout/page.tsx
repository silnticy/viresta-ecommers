import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { rupiah, SHIPPING_FEE, FREE_SHIPPING_MIN } from "@/lib/format";
import { placeOrderAction } from "@/actions/order";
import { ActionForm, SubmitButton } from "@/components/customer/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checkout" };

export default async function Checkout() {
  const user = await requireUser();
  const [items, addrs] = await Promise.all([
    db.cartItem.findMany({ where: { cart: { userId: user.id } }, include: { product: true } }),
    db.address.findMany({ where: { userId: user.id }, orderBy: { id: "desc" }, take: 1 }),
  ]);
  if (items.length === 0) redirect("/cart");
  const a = addrs[0];
  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-brand-900">Checkout</h1>
      <div className="grid gap-6 lg:grid-cols-3">
        <ActionForm action={placeOrderAction} className="card space-y-4 lg:col-span-2">
          <h2 className="text-lg font-bold">Alamat Pengiriman</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Nama penerima</label><input name="shipName" defaultValue={a?.recipient ?? user.name} required className="input" /></div>
            <div><label className="label">No. telepon</label><input name="shipPhone" defaultValue={a?.phone ?? user.phone ?? ""} required className="input" /></div>
          </div>
          <div><label className="label">Alamat lengkap</label><textarea name="street" defaultValue={a?.street} required rows={3} className="input" /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="label">Kota</label><input name="city" defaultValue={a?.city} required className="input" /></div>
            <div><label className="label">Provinsi</label><input name="province" defaultValue={a?.province} required className="input" /></div>
            <div><label className="label">Kode pos</label><input name="postal" defaultValue={a?.postal} required className="input" /></div>
          </div>
          <div><label className="label">Catatan (opsional)</label><input name="note" className="input" /></div>
          <p className="rounded-xl bg-brand-50 p-3 text-sm text-brand-800">Pembayaran: transfer bank manual. Detail rekening dan upload bukti ada di halaman pesanan setelah checkout.</p>
          <SubmitButton>Buat Pesanan</SubmitButton>
        </ActionForm>
        <aside className="card h-fit space-y-2 text-sm">
          <h2 className="text-lg font-bold">Pesanan Anda</h2>
          {items.map((i) => <div key={i.id} className="flex justify-between"><span>{i.product.name} × {i.quantity}</span><span>{rupiah(i.product.price * i.quantity)}</span></div>)}
          <div className="flex justify-between border-t pt-2"><span>Ongkir</span><span>{shipping === 0 ? "Gratis" : rupiah(shipping)}</span></div>
          <div className="flex justify-between text-lg font-bold text-brand-800"><span>Total</span><span>{rupiah(subtotal + shipping)}</span></div>
          <p className="text-xs text-neutral-500">Harga final dihitung ulang oleh server saat pesanan dibuat.</p>
        </aside>
      </div>
    </div>
  );
}
