import Link from "next/link";
import Image from "next/image";
import { getSettings } from "@/lib/settings";

export async function Footer() {
  const s = await getSettings();
  return (
    <footer className="mt-20 bg-brand-900 text-brand-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="space-y-3">
          <div className="inline-block rounded-xl bg-white px-3 py-2"><Image src="/images/logo-viresta.png" alt="VIRESTA" width={140} height={56} className="h-9 w-auto" /></div>
          <p className="text-sm">Toko online supermarket modern untuk buah, sayur, daging, dan kebutuhan harian keluarga Anda.</p>
        </div>
        <div><h4 className="mb-3 font-semibold text-white">Belanja</h4><ul className="space-y-2 text-sm"><li><Link href="/shop">Semua Produk</Link></li><li><Link href="/shop?category=buah-segar">Buah Segar</Link></li><li><Link href="/shop?category=sayuran">Sayuran</Link></li><li><Link href="/shop?category=daging-sapi">Daging</Link></li></ul></div>
        <div><h4 className="mb-3 font-semibold text-white">Akun</h4><ul className="space-y-2 text-sm"><li><Link href="/profile">Profil</Link></li><li><Link href="/orders">Riwayat Pesanan</Link></li><li><Link href="/cart">Keranjang</Link></li></ul></div>
        <div><h4 className="mb-3 font-semibold text-white">Hubungi Kami</h4><ul className="space-y-2 text-sm"><li>{s.storeAddress}</li><li>{s.storeEmail}</li><li>+{s.storePhone}</li><li><Link href="/about">Tentang</Link> · <Link href="/contact">Kontak</Link></li></ul></div>
      </div>
      <div className="border-t border-brand-800 py-4 text-center text-xs">© {new Date().getFullYear()} {s.storeName}. Seluruh hak cipta dilindungi.</div>
    </footer>
  );
}
