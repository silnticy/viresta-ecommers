export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");
export const dateID = (d: Date) => d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
export const ORDER_STATUS: Record<string, string> = { PENDING: "Menunggu Pembayaran", PROCESSING: "Diproses", SHIPPED: "Dikirim", COMPLETED: "Selesai", CANCELLED: "Dibatalkan" };
export const PAYMENT_STATUS: Record<string, string> = { PENDING: "Pending", WAITING_VERIFICATION: "Waiting Verification", PAID: "Paid", REJECTED: "Rejected" };
export const SHIPPING_FEE = 15000;
export const FREE_SHIPPING_MIN = 150000;
