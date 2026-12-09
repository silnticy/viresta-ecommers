import Image from "next/image";
import { adminLoginAction } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/customer/ui";
export const metadata = { title: "Login" };
export default function AdminLogin() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-900 px-4">
      <ActionForm action={adminLoginAction} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-xl">
        <Image src="/images/logo-viresta.png" alt="VIRESTA" width={160} height={64} className="mx-auto h-12 w-auto" />
        <h1 className="text-center text-lg font-bold text-brand-900">Admin Panel</h1>
        <div><label className="label">Email</label><input name="email" type="email" required className="input" /></div>
        <div><label className="label">Password</label><input name="password" type="password" required className="input" /></div>
        <SubmitButton className="btn w-full">Masuk</SubmitButton>
      </ActionForm>
    </div>
  );
}
