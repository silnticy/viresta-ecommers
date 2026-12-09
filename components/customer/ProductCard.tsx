import Link from "next/link";
import { Apple, Carrot, Beef, Drumstick, ShoppingBasket } from "lucide-react";
import { rupiah } from "@/lib/format";
import { AddToCartButton } from "./ui";

type P = { id: string; name: string; slug: string; price: number; oldPrice: number | null; unit: string; stock: number; image: string | null; category: { emoji: string; name: string; slug?: string } };
const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = { "buah-segar": Apple, sayuran: Carrot, "daging-sapi": Beef, "ayam-unggas": Drumstick, "kebutuhan-harian": ShoppingBasket };

export function ProductImage({ p, className = "" }: { p: { name: string; image: string | null; category: { emoji: string; slug?: string } }; className?: string }) {
  if (p.image) return <img src={p.image} alt={p.name} className={`object-cover ${className}`} />; // eslint-disable-line @next/next/no-img-element
  const Icon = categoryIcons[p.category.slug ?? ""] ?? ShoppingBasket;
  return <div className={`flex items-center justify-center bg-gradient-to-br from-brand-50 to-brand-200 text-brand-700 ${className}`} aria-label={p.name}><Icon className="h-14 w-14" /></div>;
}

export function ProductCard({ p }: { p: P }) {
  const disc = p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return (
    <div className="group animate-fadeUp overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/product/${p.slug}`} className="relative block overflow-hidden">
        <ProductImage p={p} className="h-44 w-full transition duration-500 group-hover:scale-105" />
        {disc > 0 && <span className="badge absolute left-3 top-3 bg-red-600 text-white">-{disc}%</span>}
      </Link>
      <div className="space-y-2 p-4">
        <p className="text-xs font-medium text-brand-600">{p.category.name}</p>
        <Link href={`/product/${p.slug}`} className="line-clamp-1 font-semibold text-neutral-900 hover:text-brand-700">{p.name}</Link>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-brand-800">{rupiah(p.price)}</span>
          <span className="text-xs text-neutral-500">/ {p.unit}</span>
          {disc > 0 && <span className="text-xs text-neutral-400 line-through">{rupiah(p.oldPrice!)}</span>}
        </div>
        <AddToCartButton productId={p.id} disabled={p.stock <= 0} />
      </div>
    </div>
  );
}
