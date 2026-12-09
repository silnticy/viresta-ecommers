"use client";
import { saveBannerAction, saveCategoryAction, saveSettingsAction } from "@/actions/admin";
import { ActionForm, SubmitButton } from "@/components/customer/ui";
import type { Settings } from "@/lib/settings";

export function CategoryForm({ category }: { category?: { id: string; name: string; emoji: string; description: string | null } }) {
  return (
    <ActionForm action={saveCategoryAction.bind(null, category?.id ?? null)} className="card space-y-3">
      <h2 className="font-bold">{category ? "Edit Kategori" : "Tambah Kategori"}</h2>
      <div className="grid grid-cols-4 gap-3"><div><label className="label">Emoji</label><input name="emoji" defaultValue={category?.emoji ?? "🛒"} required className="input" /></div><div className="col-span-3"><label className="label">Nama</label><input name="name" defaultValue={category?.name} required className="input" /></div></div>
      <div><label className="label">Deskripsi</label><input name="description" defaultValue={category?.description ?? ""} className="input" /></div>
      <SubmitButton>Simpan</SubmitButton>
    </ActionForm>
  );
}

export function BannerForm({ banner }: { banner?: { id: string; title: string; link: string; sortOrder: number; isActive: boolean } }) {
  return (
    <ActionForm action={saveBannerAction.bind(null, banner?.id ?? null)} className="card space-y-3">
      <h2 className="font-bold">{banner ? "Edit Banner" : "Tambah Banner"}</h2>
      <div><label className="label">Judul</label><input name="title" defaultValue={banner?.title} required className="input" /></div>
      <div className="grid grid-cols-2 gap-3"><div><label className="label">Link (diawali /)</label><input name="link" defaultValue={banner?.link ?? "/shop"} required className="input" /></div><div><label className="label">Urutan</label><input name="sortOrder" type="number" min={0} defaultValue={banner?.sortOrder ?? 0} className="input" /></div></div>
      <div><label className="label">Gambar {banner ? "(kosongkan jika tidak diganti)" : "(wajib)"}</label><input name="image" type="file" accept="image/jpeg,image/png,image/webp" className="input" /></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={banner?.isActive ?? true} />Aktif</label>
      <SubmitButton>Simpan</SubmitButton>
    </ActionForm>
  );
}

export function SettingsForm({ s }: { s: Settings }) {
  const f = (k: keyof Settings, l: string) => <div key={k}><label className="label">{l}</label><input name={k} defaultValue={s[k]} required className="input" /></div>;
  return (
    <ActionForm action={saveSettingsAction} className="card max-w-xl space-y-3">
      {f("storeName", "Nama toko")}{f("storeEmail", "Email")}{f("storePhone", "WhatsApp (format 628...)")}{f("storeAddress", "Alamat toko")}
      <hr />{f("bankName", "Bank")}{f("bankAccount", "No. rekening")}{f("bankHolder", "Atas nama")}
      <SubmitButton>Simpan Pengaturan</SubmitButton>
    </ActionForm>
  );
}
