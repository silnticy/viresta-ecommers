import Link from "next/link";
import { Apple, Carrot, Beef, Drumstick, ShoppingBasket } from "lucide-react";
import { db } from "@/lib/db";
import { CategoryForm } from "@/components/admin/CrudForms";
import { ConfirmButton } from "@/components/customer/ui";
import { deleteCategoryAction } from "@/actions/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kategori" };

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "buah-segar": Apple,
  sayuran: Carrot,
  "daging-sapi": Beef,
  "ayam-unggas": Drumstick,
  "kebutuhan-harian": ShoppingBasket,
};

export default async function AdminCategories({ searchParams }: { searchParams: { edit?: string } }) {
  const cats = await db.category.findMany({ include: { _count: { select: { products: true } } } });
  const editing = cats.find((c) => c.id === searchParams.edit);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-brand-900">Kategori</h1>
      <div className="max-w-md"><CategoryForm key={editing?.id ?? "new"} category={editing} />{editing && <Link href="/admin/categories" className="mt-2 inline-block text-sm text-brand-700">Batal edit</Link>}</div>
      <div className="card overflow-x-auto p-0"><table className="w-full text-left text-sm"><tbody className="divide-y">{cats.map((c) => {
        const Icon = categoryIcons[c.slug] ?? ShoppingBasket;
        return <tr key={c.id}><td className="p-3 text-brand-700"><Icon className="h-6 w-6" /></td><td className="font-medium">{c.name}</td><td>{c._count.products} produk</td><td className="space-x-2 p-3 text-right"><Link href={`/admin/categories?edit=${c.id}`} className="btn-outline !px-3 !py-1">Edit</Link>{c._count.products === 0 ? <ConfirmButton onConfirm={deleteCategoryAction.bind(null, c.id)}>Hapus</ConfirmButton> : <span className="text-xs text-neutral-400">berisi produk</span>}</td></tr>;
      })}</tbody></table></div>
    </div>
  );
}
