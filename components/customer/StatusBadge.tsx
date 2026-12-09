import { ORDER_STATUS, PAYMENT_STATUS } from "@/lib/format";
const C: Record<string, string> = { PENDING: "bg-amber-100 text-amber-800", WAITING_VERIFICATION: "bg-blue-100 text-blue-800", PAID: "bg-brand-100 text-brand-800", REJECTED: "bg-red-100 text-red-700", PROCESSING: "bg-blue-100 text-blue-800", SHIPPED: "bg-purple-100 text-purple-800", COMPLETED: "bg-brand-100 text-brand-800", CANCELLED: "bg-neutral-200 text-neutral-700" };
export function StatusBadge({ status, kind = "order" }: { status: string; kind?: "order" | "payment" }) {
  return <span className={`badge ${C[status] ?? "bg-neutral-100"}`}>{(kind === "order" ? ORDER_STATUS : PAYMENT_STATUS)[status] ?? status}</span>;
}
