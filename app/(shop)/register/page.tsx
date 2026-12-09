import Link from "next/link";
import { registerAction } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/customer/ui";
export const metadata = { title: "Daftar" };
export default function Register() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <ActionForm action={registerAction} className="card space-y-4">
        <h1 className="text-2xl font-bold text-brand-900">Buat Akun</h1>
        <div><label className="label">Nama lengkap</label><input name="name" required className="input" /></div>
        <div><label className="label">Email</label><input name="email" type="email" required className="input" /></div>
        <div><label className="label">No. telepon</label><input name="phone" className="input" /></div>
        <div><label className="label">Password (min. 8 karakter)</label><input name="password" type="password" minLength={8} required className="input" /></div>
        <SubmitButton className="btn w-full">Daftar</SubmitButton>
        <p className="text-center text-sm">Sudah punya akun? <Link href="/login" className="font-semibold text-brand-700">Masuk</Link></p>
      </ActionForm>
    </div>
  );
}
