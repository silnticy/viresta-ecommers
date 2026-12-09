import Link from "next/link";
import { Truck, ShieldCheck, Leaf, Clock, Apple, Carrot, Beef, Drumstick, ShoppingBasket } from "lucide-react";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/customer/ProductCard";
import { HeroSlider } from "@/components/customer/HeroSlider";

export const dynamic = "force-dynamic";
const inc = { category: { select: { emoji: true, name: true } } };

const HERO_BANNERS = [
  { id: "hero-fruits", title: "Buah Segar Kualitas Terbaik", image: "/images/hero-fruits.webp", link: "/shop?category=buah-segar" },
  { id: "hero-vegetables", title: "Sayur Segar Kualitas Terbaik", image: "/images/hero-vegetables.webp", link: "/shop?category=sayuran" },
  { id: "hero-meat", title: "Daging Sapi & Ayam Kualitas Terbaik", image: "/images/hero-meat.webp", link: "/shop?category=daging-sapi" },
];

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "buah-segar": Apple,
  sayuran: Carrot,
  "daging-sapi": Beef,
  "ayam-unggas": Drumstick,
  "kebutuhan-harian": ShoppingBasket,
};

export default async function Home() {
  const [cats, best, latest, promo] = await Promise.all([
    db.category.findMany({ include: { _count: { select: { products: true } } } }),
    db.product.findMany({ where: { isActive: true }, orderBy: { sold: "desc" }, take: 4, include: inc }),
    db.product.findMany({ where: { isActive: true }, orderBy: { createdAt: "desc" }, take: 4, include: inc }),
    db.product.findMany({ where: { isActive: true, oldPrice: { not: null } }, take: 4, include: inc }),
  ]);
  const promoList = promo.filter((p) => p.oldPrice && p.oldPrice > p.price);
  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-6">
      {/* Hero: 3 gambar default dengan slider animasi */}
      <section>
        <HeroSlider banners={HERO_BANNERS} />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[[Truck, "Pengiriman Cepat", "Ke seluruh Indonesia"], [Leaf, "Selalu Segar", "Dipilih setiap hari"], [ShieldCheck, "Aman & Terpercaya", "Verifikasi pembayaran"], [Clock, "Gratis Ongkir", "Belanja min. Rp150.000"]].map(([Icon, t, d]) => {
          const I = Icon as typeof Truck;
          return <div key={t as string} className="card flex items-center gap-4"><span className="rounded-full bg-brand-100 p-3 text-brand-700"><I /></span><div><p className="font-semibold">{t as string}</p><p className="text-sm text-neutral-500">{d as string}</p></div></div>;
        })}
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold text-brand-900">Kategori</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {cats.map((c) => {
            const Icon = categoryIcons[c.slug] ?? ShoppingBasket;
            return (
              <Link key={c.id} href={`/category/${c.slug}`} className="card text-center transition hover:-translate-y-1 hover:border-brand-400 hover:shadow-md">
                <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Icon className="h-8 w-8" /></div>
                <p className="font-semibold">{c.name}</p><p className="text-xs text-neutral-500">{c._count.products} produk</p>
              </Link>
            );
          })}
        </div>
      </section>

      <Section title="Produk Terlaris" href="/shop?sort=terlaris" items={best} />
      {promoList.length > 0 && (
        <section className="rounded-3xl bg-gradient-to-r from-brand-800 to-brand-600 p-6 text-white">
          <h2 className="mb-1 text-2xl font-bold">Promo Spesial</h2><p className="mb-5 text-brand-100">Harga hemat untuk produk pilihan minggu ini.</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 [&_.card]:text-neutral-800">{promoList.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}
      <Section title="Produk Terbaru" href="/shop?sort=terbaru" items={latest} />
    </div>
  );
}

function Section({ title, href, items }: { title: string; href: string; items: React.ComponentProps<typeof ProductCard>["p"][] }) {
  return (
    <section>
      <div className="mb-4 flex items-end justify-between"><h2 className="text-2xl font-bold text-brand-900">{title}</h2><Link href={href} className="text-sm font-semibold text-brand-700 hover:underline">Lihat semua →</Link></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  );
}
