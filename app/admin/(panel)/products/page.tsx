import Link from "next/link";
import { db } from "@/lib/db";
import { rupiah } from "@/lib/format";
import { ProductForm } from "@/components/admin/ProductForm";
import { ConfirmButton } from "@/components/customer/ui";
import { deleteProductAction } from "@/actions/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Produk" };

export default async function AdminProducts({ searchParams }: { searchParams: { edit?: string; new?: string } }) {
  const [products, categories] = await Promise.all([db.product.findMany({ orderBy: { createdAt: "desc" }, include: { category: true } }), db.category.findMany()]);
  const editing = searchParams.edit ? products.find((p) => p.id === searchParams.edit) : undefined;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold text-brand-900">Produk</h1>{!editing && searchParams.new !== "1" && <Link href="/admin/products?new=1" className="btn">+ Tambah Produk</Link>}</div>
      {(editing || searchParams.new === "1") && <div className="max-w-xl"><ProductForm key={editing?.id ?? "new"} product={editing} categories={categories} /><Link href="/admin/products" className="mt-2 inline-block text-sm text-brand-700">← Tutup form</Link></div>}
      <div className="card overflow-x-auto p-0"><table className="w-full text-left text-sm"><thead className="bg-neutral-50 text-xs uppercase text-neutral-500"><tr><th className="p-3">Produk</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Status</th><th /></tr></thead><tbody className="divide-y">
        {products.map((p) => <tr key={p.id}><td className="p-3 font-medium">{p.name}</td><td>{p.category.name}</td><td>{rupiah(p.price)}/{p.unit}</td><td className={p.stock <= 10 ? "font-bold text-amber-600" : ""}>{p.stock}</td><td>{p.isActive ? "Aktif" : "Nonaktif"}</td>
          <td className="space-x-2 whitespace-nowrap p-3"><Link href={`/admin/products?edit=${p.id}`} className="btn-outline !px-3 !py-1">Edit</Link><ConfirmButton onConfirm={deleteProductAction.bind(null, p.id)} message="Hapus produk? Jika sudah pernah dipesan, produk hanya dinonaktifkan.">Hapus</ConfirmButton></td></tr>)}
      </tbody></table></div>
    </div>
  );
}
