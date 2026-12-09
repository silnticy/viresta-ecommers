import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { addAddressAction, deleteAddressAction, updateProfileAction } from "@/actions/account";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/customer/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profil" };

export default async function Profile() {
  const user = await requireUser();
  const addrs = await db.address.findMany({ where: { userId: user.id, label: { not: "Checkout" } } });
  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 md:grid-cols-2">
      <ActionForm action={updateProfileAction} className="card h-fit space-y-4">
        <h1 className="text-2xl font-bold text-brand-900">Profil Saya</h1>
        <div><label className="label">Email</label><input value={user.email} disabled className="input bg-neutral-100" /></div>
        <div><label className="label">Nama</label><input name="name" defaultValue={user.name} required className="input" /></div>
        <div><label className="label">Telepon</label><input name="phone" defaultValue={user.phone ?? ""} className="input" /></div>
        <SubmitButton>Simpan</SubmitButton>
      </ActionForm>
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-brand-900">Alamat Tersimpan</h2>
        {addrs.map((a) => (
          <div key={a.id} className="card flex justify-between gap-3 text-sm">
            <div><p className="font-semibold">{a.label} · {a.recipient}</p><p>{a.street}, {a.city}, {a.province} {a.postal}</p><p className="text-neutral-500">{a.phone}</p></div>
            <ConfirmButton onConfirm={deleteAddressAction.bind(null, a.id)} message="Hapus alamat ini?">Hapus</ConfirmButton>
          </div>
        ))}
        <ActionForm action={addAddressAction} className="card space-y-3">
          <h3 className="font-semibold">Tambah Alamat</h3>
          <div className="grid grid-cols-2 gap-3"><input name="label" placeholder="Label (Rumah)" required className="input" /><input name="recipient" placeholder="Penerima" required className="input" /></div>
          <input name="phone" placeholder="No. telepon" required className="input" />
          <textarea name="street" placeholder="Alamat lengkap" required rows={2} className="input" />
          <div className="grid grid-cols-3 gap-3"><input name="city" placeholder="Kota" required className="input" /><input name="province" placeholder="Provinsi" required className="input" /><input name="postal" placeholder="Kode pos" required className="input" /></div>
          <SubmitButton>Tambah Alamat</SubmitButton>
        </ActionForm>
      </div>
    </div>
  );
}
