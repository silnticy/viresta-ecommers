import { db } from "@/lib/db";
import { dateID, rupiah } from "@/lib/format";
import { StatusBadge } from "@/components/customer/StatusBadge";
import { OrderStatusButtons } from "@/components/admin/OrderActions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pesanan" };

export default async function AdminOrders() {
  const orders = await db.order.findMany({ orderBy: { createdAt: "desc" }, include: { items: true, payment: true, user: { select: { name: true, email: true } } } });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-brand-900">Pesanan</h1>
      {orders.length === 0 && <p className="card text-neutral-500">Belum ada pesanan.</p>}
      {orders.map((o) => (
        <div key={o.id} className="card space-y-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-base font-bold">{o.code}</p><p className="text-neutral-500">{dateID(o.createdAt)} · {o.user.name} ({o.user.email})</p></div><div className="flex gap-2"><StatusBadge status={o.status} />{o.payment && <StatusBadge status={o.payment.status} kind="payment" />}</div><p className="text-lg font-bold text-brand-800">{rupiah(o.total)}</p></div>
          <p>{o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</p>
          <p className="text-neutral-600">Kirim ke: {o.shipName}, {o.shipPhone} — {o.shipAddress}{o.note && ` · Catatan: ${o.note}`}</p>
          <OrderStatusButtons orderId={o.id} status={o.status} paid={o.payment?.status === "PAID"} />
        </div>))}
    </div>
  );
}
