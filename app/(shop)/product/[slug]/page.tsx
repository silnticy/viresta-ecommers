import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { rupiah } from "@/lib/format";
import { ProductCard, ProductImage } from "@/components/customer/ProductCard";
import { AddToCartButton } from "@/components/customer/ui";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const p = await db.product.findFirst({ where: { slug: params.slug, isActive: true }, include: { category: true } });
  if (!p) notFound();
  const related = await db.product.findMany({ where: { categoryId: p.categoryId, isActive: true, id: { not: p.id } }, take: 4, include: { category: { select: { emoji: true, name: true, slug: true } } } });
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border bg-white"><ProductImage p={p} className="h-96 w-full" /></div>
        <div className="space-y-4">
          <p className="text-sm font-semibold text-brand-600">{p.category.emoji} {p.category.name}</p>
          <h1 className="text-3xl font-bold text-brand-900">{p.name}</h1>
          <div className="flex items-baseline gap-3"><span className="text-3xl font-bold text-brand-800">{rupiah(p.price)}</span><span className="text-neutral-500">/ {p.unit}</span>{p.oldPrice && p.oldPrice > p.price && <span className="text-neutral-400 line-through">{rupiah(p.oldPrice)}</span>}</div>
          <p className="text-neutral-600">{p.description}</p>
          <p className="text-sm">{p.stock > 0 ? <span className="text-brand-700">Stok tersedia: {p.stock}</span> : <span className="text-red-600">Stok habis</span>} · Terjual {p.sold}</p>
          <div className="max-w-sm"><AddToCartButton productId={p.id} disabled={p.stock <= 0} withQty /></div>
        </div>
      </div>
      {related.length > 0 && <section className="mt-14"><h2 className="mb-4 text-2xl font-bold text-brand-900">Produk Serupa</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div></section>}
    </div>
  );
}
