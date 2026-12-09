import Link from "next/link";
import Image from "next/image";
import { Search, ShoppingCart, User } from "lucide-react";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logoutAction } from "@/actions/auth";

export async function Navbar() {
  const user = await getUser();
  const count = user ? (await db.cartItem.aggregate({ where: { cart: { userId: user.id } }, _sum: { quantity: true } }))._sum.quantity ?? 0 : 0;
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="bg-brand-800 py-1.5 text-center text-xs text-white">Gratis ongkir untuk belanja min. Rp150.000 · Segar setiap hari</div>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link href="/"><Image src="/images/logo-viresta.png" alt="VIRESTA" width={150} height={60} className="h-10 w-auto object-contain mix-blend-multiply" priority /></Link>
        <form action="/shop" className="relative hidden flex-1 md:block">
          <input name="q" placeholder="Cari buah, sayur, daging..." className="input pr-12" />
          <button className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-brand-700 p-1.5 text-white" aria-label="Cari"><Search size={16} /></button>
        </form>
        <nav className="ml-auto flex items-center gap-1 text-sm font-medium sm:gap-3">
          <Link href="/shop" className="hidden px-2 hover:text-brand-700 sm:block">Belanja</Link>
          <Link href="/about" className="hidden px-2 hover:text-brand-700 lg:block">Tentang</Link>
          <Link href="/contact" className="hidden px-2 hover:text-brand-700 lg:block">Kontak</Link>
          <Link href="/cart" className="relative rounded-full p-2 hover:bg-brand-50" aria-label="Keranjang">
            <ShoppingCart size={22} />
            {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">{count}</span>}
          </Link>
          {user ? (
            <div className="group relative">
              <button className="flex items-center gap-1 rounded-full p-2 hover:bg-brand-50"><User size={22} /><span className="hidden max-w-24 truncate sm:block">{user.name.split(" ")[0]}</span></button>
              <div className="invisible absolute right-0 top-full w-44 rounded-xl border bg-white p-2 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100">
                <Link href="/profile" className="block rounded-lg px-3 py-2 hover:bg-brand-50">Profil</Link>
                <Link href="/orders" className="block rounded-lg px-3 py-2 hover:bg-brand-50">Pesanan Saya</Link>
                <form action={logoutAction}><button className="w-full rounded-lg px-3 py-2 text-left text-red-600 hover:bg-red-50">Keluar</button></form>
              </div>
            </div>
          ) : (<><Link href="/login" className="btn-outline !py-1.5">Masuk</Link><Link href="/register" className="btn !py-1.5">Daftar</Link></>)}
        </nav>
      </div>
      <form action="/shop" className="px-4 pb-3 md:hidden"><input name="q" placeholder="Cari produk..." className="input" /></form>
    </header>
  );
}
