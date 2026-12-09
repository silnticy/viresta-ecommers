"use client";
import { saveProductAction } from "@/actions/admin";
import { ActionForm, SubmitButton } from "@/components/customer/ui";

type P = { id: string; name: string; description: string; price: number; oldPrice: number | null; unit: string; stock: number; categoryId: string; isActive: boolean; image: string | null };
export function ProductForm({ product, categories }: { product?: P; categories: { id: string; name: string }[] }) {
  return (
    <ActionForm action={saveProductAction.bind(null, product?.id ?? null)} className="card space-y-3">
      <h2 className="text-lg font-bold">{product ? "Edit Produk" : "Tambah Produk"}</h2>
      <div><label className="label">Nama</label><input name="name" defaultValue={product?.name} required className="input" /></div>
      <div><label className="label">Deskripsi</label><textarea name="description" defaultValue={product?.description} required rows={3} className="input" /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Harga (Rp)</label><input name="price" type="number" min={100} defaultValue={product?.price} required className="input" /></div>
        <div><label className="label">Harga coret (opsional)</label><input name="oldPrice" type="number" min={0} defaultValue={product?.oldPrice ?? ""} className="input" /></div>
        <div><label className="label">Satuan</label><input name="unit" defaultValue={product?.unit ?? "kg"} required className="input" /></div>
        <div><label className="label">Stok</label><input name="stock" type="number" min={0} defaultValue={product?.stock ?? 0} required className="input" /></div>
      </div>
      <div><label className="label">Kategori</label><select name="categoryId" defaultValue={product?.categoryId ?? ""} required className="input"><option value="" disabled>Pilih...</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
      <div><label className="label">Gambar (JPG/PNG/WebP, maks 4MB){product?.image && " — kosongkan jika tidak diganti"}</label><input name="image" type="file" accept="image/jpeg,image/png,image/webp" className="input" /></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} />Aktif (tampil di toko)</label>
      <SubmitButton>Simpan Produk</SubmitButton>
    </ActionForm>
  );
}
