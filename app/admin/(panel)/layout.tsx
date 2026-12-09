import Link from "next/link";
import Image from "next/image";
import { LayoutDashboard, Package, Tags, ClipboardList, Users, ImageIcon, CreditCard, Settings, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminLogoutAction } from "@/actions/auth";

const nav = [["dashboard", "Dashboard", LayoutDashboard], ["products", "Produk", Package], ["categories", "Kategori", Tags], ["orders", "Pesanan", ClipboardList], ["customers", "Pelanggan", Users], ["banners", "Banner", ImageIcon], ["payments", "Pembayaran", CreditCard], ["settings", "Pengaturan", Settings]] as const;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-screen bg-neutral-100 md:flex">
      <aside className="bg-brand-900 p-4 text-brand-100 md:min-h-screen md:w-60">
        <div className="mb-4 rounded-xl bg-white p-2"><Image src="/images/logo-viresta.png" alt="VIRESTA" width={140} height={56} className="h-9 w-auto" /></div>
        <nav className="flex flex-wrap gap-1 md:flex-col">
          {nav.map(([h, l, I]) => <Link key={h} href={`/admin/${h}`} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-brand-800"><I size={16} />{l}</Link>)}
        </nav>
        <div className="mt-4 border-t border-brand-800 pt-3 text-xs"><p className="truncate">{admin.email}</p><form action={adminLogoutAction}><button className="mt-2 flex items-center gap-1 text-red-300"><LogOut size={14} />Keluar</button></form></div>
      </aside>
      <main className="flex-1 overflow-x-auto p-4 md:p-8">{children}</main>
    </div>
  );
}
