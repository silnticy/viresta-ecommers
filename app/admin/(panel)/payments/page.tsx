import { db } from "@/lib/db";
import { dateID, rupiah } from "@/lib/format";
import { StatusBadge } from "@/components/customer/StatusBadge";
import { PaymentButtons } from "@/components/admin/OrderActions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pembayaran" };

export default async function AdminPayments() {
  const pays = await db.payment.findMany({ orderBy: [{ createdAt: "desc" }], include: { order: { include: { user: { select: { name: true } } } } } });
  const rank: Record<string, number> = { WAITING_VERIFICATION: 0, PENDING: 1, REJECTED: 2, PAID: 3 };
  pays.sort((a, b) => rank[a.status] - rank[b.status]);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-brand-900">Pembayaran</h1>
      <p className="text-sm text-neutral-600">Verifikasi hanya setelah dana benar-benar masuk ke rekening toko dan sesuai nominal.</p>
      {pays.map((p) => (
        <div key={p.id} className="card flex flex-wrap items-start gap-4 text-sm">
          {p.proofUrl ? <a href={`/api/payment-proof/${p.id}`} target="_blank" rel="noreferrer">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/api/payment-proof/${p.id}`} alt="Bukti" className="h-28 w-28 rounded-lg border object-cover" /></a> : <div className="flex h-28 w-28 items-center justify-center rounded-lg border bg-neutral-50 text-xs text-neutral-400">Belum ada bukti</div>}
          <div className="flex-1 space-y-1"><p className="font-bold">{p.order.code} · {p.order.user.name}</p><p>{rupiah(p.amount)} · {dateID(p.createdAt)}</p><StatusBadge status={p.status} kind="payment" />{p.adminNote && <p className="text-red-600">Catatan: {p.adminNote}</p>}</div>
          {p.status === "WAITING_VERIFICATION" && <PaymentButtons paymentId={p.id} />}
        </div>))}
      {pays.length === 0 && <p className="card text-neutral-500">Belum ada pembayaran.</p>}
    </div>
  );
}
