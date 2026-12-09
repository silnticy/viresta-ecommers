import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { dateID, rupiah } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { StatusBadge } from "@/components/customer/StatusBadge";
import { ProofForm } from "@/components/customer/ProofForm";
import { ConfirmButton } from "@/components/customer/ui";
import { cancelOrderAction } from "@/actions/order";

export const dynamic = "force-dynamic";

export default async function OrderDetail({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const o = await db.order.findFirst({ where: { id: params.id, userId: user.id }, include: { items: true, payment: true } });
  if (!o) notFound();
  const s = await getSettings();
  const pay = o.payment;
  const canPay = o.status !== "CANCELLED" && pay && (pay.status === "PENDING" || pay.status === "REJECTED" || pay.status === "WAITING_VERIFICATION");
  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <div className="card"><div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-bold text-brand-900">{o.code}</h1><StatusBadge status={o.status} /></div><p className="text-sm text-neutral-500">{dateID(o.createdAt)}</p>
          <div className="mt-4 divide-y text-sm">{o.items.map((i) => <div key={i.id} className="flex justify-between py-2"><span>{i.name} × {i.quantity}</span><span>{rupiah(i.price * i.quantity)}</span></div>)}</div>
          <div className="mt-3 space-y-1 border-t pt-3 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{rupiah(o.subtotal)}</span></div><div className="flex justify-between"><span>Ongkir</span><span>{o.shipping ? rupiah(o.shipping) : "Gratis"}</span></div><div className="flex justify-between text-lg font-bold text-brand-800"><span>Total</span><span>{rupiah(o.total)}</span></div></div></div>
        <div className="card text-sm"><h2 className="mb-1 font-bold">Pengiriman</h2><p>{o.shipName} · {o.shipPhone}</p><p>{o.shipAddress}</p></div>
      </div>
      <aside className="card h-fit space-y-3 text-sm">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Pembayaran</h2>{pay && <StatusBadge status={pay.status} kind="payment" />}</div>
        {pay?.status === "PAID" ? <p className="text-brand-800">Pembayaran telah diverifikasi admin.</p> : o.status === "CANCELLED" ? <p>Pesanan dibatalkan.</p> : (
          <>
            <div className="rounded-xl bg-brand-50 p-3"><p>Transfer <b>{rupiah(o.total)}</b> ke:</p><p className="mt-1 font-bold">{s.bankName} {s.bankAccount}</p><p>a.n. {s.bankHolder}</p></div>
            {pay?.status === "REJECTED" && <p className="rounded-lg bg-red-50 p-2 text-red-700">Bukti ditolak{pay.adminNote ? `: ${pay.adminNote}` : ""}. Silakan unggah ulang.</p>}
            {pay?.status === "WAITING_VERIFICATION" && <p className="text-blue-700">Bukti sudah dikirim, menunggu verifikasi admin. Anda dapat menggantinya.</p>}
            {pay?.proofUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/api/payment-proof/${pay.id}`} alt="Bukti pembayaran" className="max-h-48 rounded-lg border" />}
            {canPay && <ProofForm orderId={o.id} />}
          </>
        )}
        {o.status === "PENDING" && pay?.status !== "PAID" && <ConfirmButton onConfirm={cancelOrderAction.bind(null, o.id)} message="Batalkan pesanan ini?">Batalkan Pesanan</ConfirmButton>}
      </aside>
    </div>
  );
}
