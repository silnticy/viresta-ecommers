import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { dateID, rupiah } from "@/lib/format";
import { StatusBadge } from "@/components/customer/StatusBadge";

export const dynamic = "force-dynamic";
export const metadata = { title: "Riwayat Pesanan" };

export default async function Orders() {
  const user = await requireUser();
  const orders = await db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { payment: true, _count: { select: { items: true } } } });
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-brand-900">Riwayat Pesanan</h1>
      {orders.length === 0 ? <p className="card text-center text-neutral-500">Belum ada pesanan.</p> : (
        <div className="space-y-3">{orders.map((o) => (
          <Link key={o.id} href={`/orders/${o.id}`} className="card flex flex-wrap items-center justify-between gap-3 transition hover:border-brand-400">
            <div><p className="font-bold">{o.code}</p><p className="text-sm text-neutral-500">{dateID(o.createdAt)} · {o._count.items} produk</p></div>
            <div className="flex items-center gap-2"><StatusBadge status={o.status} />{o.payment && <StatusBadge status={o.payment.status} kind="payment" />}</div>
            <p className="font-bold text-brand-800">{rupiah(o.total)}</p>
          </Link>))}</div>
      )}
    </div>
  );
}
