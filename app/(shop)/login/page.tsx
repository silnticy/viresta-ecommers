import Link from "next/link";
import { loginAction } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/customer/ui";
export const metadata = { title: "Masuk" };
export default function Login({ searchParams }: { searchParams: { next?: string } }) {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <ActionForm action={loginAction} className="card space-y-4">
        <h1 className="text-2xl font-bold text-brand-900">Masuk ke VIRESTA</h1>
        <input type="hidden" name="next" value={searchParams.next ?? "/"} />
        <div><label className="label">Email</label><input name="email" type="email" required className="input" /></div>
        <div><label className="label">Password</label><input name="password" type="password" required className="input" /></div>
        <SubmitButton className="btn w-full">Masuk</SubmitButton>
        <p className="text-center text-sm">Belum punya akun? <Link href="/register" className="font-semibold text-brand-700">Daftar</Link></p>
      </ActionForm>
    </div>
  );
}
