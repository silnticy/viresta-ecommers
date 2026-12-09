"use client";
import { useTransition } from "react";
import { updateOrderStatusAction, verifyPaymentAction } from "@/actions/admin";
import { ORDER_STATUS } from "@/lib/format";

const NEXT: Record<string, string[]> = { PENDING: ["PROCESSING", "CANCELLED"], PROCESSING: ["SHIPPED", "CANCELLED"], SHIPPED: ["COMPLETED"], COMPLETED: [], CANCELLED: [] };

export function OrderStatusButtons({ orderId, status, paid }: { orderId: string; status: string; paid: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap gap-2">
      {NEXT[status]?.map((s) => {
        const blocked = s === "PROCESSING" && !paid;
        return <button key={s} disabled={pending || blocked} title={blocked ? "Verifikasi pembayaran dulu" : ""} onClick={() => { if (s !== "CANCELLED" || confirm("Batalkan pesanan? Stok dikembalikan.")) start(async () => { await updateOrderStatusAction(orderId, s); }); }} className={`${s === "CANCELLED" ? "btn-danger" : "btn"} !px-3 !py-1 disabled:opacity-40`}>{ORDER_STATUS[s]}</button>;
      })}
      {NEXT[status]?.length === 0 && <span className="text-xs text-neutral-400">Final</span>}
    </div>
  );
}

export function PaymentButtons({ paymentId }: { paymentId: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex gap-2">
      <button disabled={pending} className="btn !px-3 !py-1" onClick={() => { if (confirm("Konfirmasi pembayaran sudah diterima di rekening?")) start(async () => { await verifyPaymentAction(paymentId, "PAID"); }); }}>Verifikasi (Paid)</button>
      <button disabled={pending} className="btn-danger !px-3 !py-1" onClick={() => { const n = prompt("Alasan penolakan:"); if (n !== null) start(async () => { await verifyPaymentAction(paymentId, "REJECTED", n); }); }}>Tolak</button>
    </div>
  );
}
