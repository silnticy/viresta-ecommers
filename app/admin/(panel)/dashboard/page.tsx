import Link from "next/link";
import { db } from "@/lib/db";
import { dateID, rupiah } from "@/lib/format";
import { StatusBadge } from "@/components/customer/StatusBadge";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const since = new Date(); since.setHours(0, 0, 0, 0); since.setDate(since.getDate() - 6);
  const [sales, orders, customers, products, recent, low, paid] = await Promise.all([
    db.order.aggregate({ _sum: { total: true }, where: { payment: { status: "PAID" }, status: { not: "CANCELLED" } } }),
    db.order.count(), db.user.count(), db.product.count({ where: { isActive: true } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { payment: true } }),
    db.product.findMany({ where: { isActive: true, stock: { lte: 10 } }, orderBy: { stock: "asc" }, take: 6 }),
    db.order.findMany({ where: { payment: { status: "PAID" }, status: { not: "CANCELLED" }, createdAt: { gte: since } }, select: { total: true, createdAt: true } }),
  ]);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(since); d.setDate(d.getDate() + i); return d; });
  const series = days.map((d) => ({ label: d.toLocaleDateString("id-ID", { weekday: "short" }), v: paid.filter((o) => o.createdAt.toDateString() === d.toDateString()).reduce((s, o) => s + o.total, 0) }));
  const max = Math.max(1, ...series.map((s) => s.v));
  const stats = [["Total Penjualan", rupiah(sales._sum.total ?? 0)], ["Total Pesanan", orders], ["Total Pelanggan", customers], ["Total Produk", products]];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-brand-900">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(([l, v]) => <div key={l as string} className="card"><p className="text-sm text-neutral-500">{l}</p><p className="mt-1 text-2xl font-bold text-brand-800">{v}</p></div>)}</div>
      <div className="card"><h2 className="mb-4 font-bold">Penjualan 7 Hari Terakhir (pembayaran terverifikasi)</h2>
        <svg viewBox="0 0 560 180" className="w-full">{series.map((s, i) => { const h = (s.v / max) * 130; return <g key={i}><rect x={i * 80 + 15} y={150 - h} width={50} height={h} rx={6} className="fill-brand-500" /><text x={i * 80 + 40} y={170} textAnchor="middle" className="fill-neutral-500 text-[11px]">{s.label}</text>{s.v > 0 && <text x={i * 80 + 40} y={144 - h} textAnchor="middle" className="fill-neutral-700 text-[10px]">{Math.round(s.v / 1000)}rb</text>}</g>; })}</svg></div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card"><h2 className="mb-3 font-bold">Pesanan Terbaru</h2><div className="divide-y text-sm">{recent.map((o) => <Link key={o.id} href="/admin/orders" className="flex items-center justify-between py-2"><span><b>{o.code}</b><br /><span className="text-neutral-500">{dateID(o.createdAt)}</span></span><StatusBadge status={o.status} /><span className="font-semibold">{rupiah(o.total)}</span></Link>)}{recent.length === 0 && <p className="py-2 text-neutral-500">Belum ada pesanan.</p>}</div></div>
        <div className="card"><h2 className="mb-3 font-bold">Stok Menipis (≤ 10)</h2><div className="divide-y text-sm">{low.map((p) => <Link key={p.id} href={`/admin/products?edit=${p.id}`} className="flex justify-between py-2"><span>{p.name}</span><span className={p.stock === 0 ? "font-bold text-red-600" : "font-bold text-amber-600"}>{p.stock} {p.unit}</span></Link>)}{low.length === 0 && <p className="py-2 text-neutral-500">Semua stok aman.</p>}</div></div>
      </div>
    </div>
  );
}
