import { db } from "@/lib/db";
import { dateID } from "@/lib/format";
export const dynamic = "force-dynamic";
export const metadata = { title: "Pelanggan" };
export default async function AdminCustomers() {
  const users = await db.user.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { orders: true } } } });
  return (
    <div className="space-y-4"><h1 className="text-2xl font-bold text-brand-900">Pelanggan ({users.length})</h1>
      <div className="card overflow-x-auto p-0"><table className="w-full text-left text-sm"><thead className="bg-neutral-50 text-xs uppercase text-neutral-500"><tr><th className="p-3">Nama</th><th>Email</th><th>Telepon</th><th>Pesanan</th><th>Terdaftar</th></tr></thead><tbody className="divide-y">{users.map((u) => <tr key={u.id}><td className="p-3 font-medium">{u.name}</td><td>{u.email}</td><td>{u.phone ?? "-"}</td><td>{u._count.orders}</td><td>{dateID(u.createdAt)}</td></tr>)}</tbody></table></div></div>
  );
}
