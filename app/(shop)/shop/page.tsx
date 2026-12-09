import Link from "next/link";
import { Apple, Beef, Carrot, Drumstick, LayoutGrid, ShoppingBasket } from "lucide-react";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/customer/ProductCard";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Belanja" };

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "buah-segar": Apple,
  sayuran: Carrot,
  "daging-sapi": Beef,
  "ayam-unggas": Drumstick,
  "kebutuhan-harian": ShoppingBasket,
};

export default async function Shop({ searchParams }: { searchParams: { q?: string; category?: string; sort?: string } }) {
  const { q, category, sort } = searchParams;
  const where: Prisma.ProductWhereInput = { isActive: true, ...(q ? { OR: [{ name: { contains: q } }, { description: { contains: q } }] } : {}), ...(category ? { category: { slug: category } } : {}) };
  const orderBy: Prisma.ProductOrderByWithRelationInput = sort === "terlaris" ? { sold: "desc" } : sort === "termurah" ? { price: "asc" } : sort === "termahal" ? { price: "desc" } : { createdAt: "desc" };
  const [products, cats] = await Promise.all([
    db.product.findMany({ where, orderBy, include: { category: { select: { emoji: true, name: true, slug: true } } } }),
    db.category.findMany(),
  ]);
  const qs = (o: Record<string, string | undefined>) => { const u = new URLSearchParams(); Object.entries({ q, category, sort, ...o }).forEach(([k, v]) => v && u.set(k, v)); return `/shop?${u}`; };
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold text-brand-900">{q ? `Hasil untuk "${q}"` : category ? cats.find((c) => c.slug === category)?.name ?? "Produk" : "Semua Produk"}</h1>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Link href={qs({ category: undefined })} className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium ${!category ? "bg-brand-700 text-white border-brand-700" : "bg-white text-neutral-700 hover:border-brand-300"}`}>
          <LayoutGrid className="h-4 w-4" />
          <span>Semua</span>
        </Link>
        {cats.map((c) => {
          const Icon = categoryIcons[c.slug] ?? ShoppingBasket;
          return (
            <Link key={c.id} href={qs({ category: c.slug })} className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium ${category === c.slug ? "bg-brand-700 text-white border-brand-700" : "bg-white text-neutral-700 hover:border-brand-300"}`}>
              <Icon className="h-4 w-4" />
              <span>{c.name}</span>
            </Link>
          );
        })}
        <span className="ml-auto flex gap-2 text-sm">{[["terbaru", "Terbaru"], ["terlaris", "Terlaris"], ["termurah", "Termurah"], ["termahal", "Termahal"]].map(([k, l]) => <Link key={k} href={qs({ sort: k })} className={sort === k ? "font-bold text-brand-700" : "text-neutral-500"}>{l}</Link>)}</span>
      </div>
      {products.length === 0 ? <p className="card mt-8 text-center text-neutral-500">Produk tidak ditemukan.</p> : <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </div>
  );
}
