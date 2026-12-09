import Link from "next/link";
import { db } from "@/lib/db";
import { BannerForm } from "@/components/admin/CrudForms";
import { ConfirmButton } from "@/components/customer/ui";
import { deleteBannerAction } from "@/actions/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Banner" };

export default async function AdminBanners({ searchParams }: { searchParams: { edit?: string } }) {
  const banners = await db.banner.findMany({ orderBy: { sortOrder: "asc" } });
  const editing = banners.find((b) => b.id === searchParams.edit);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-brand-900">Banner Homepage</h1>
      <div className="max-w-md"><BannerForm key={editing?.id ?? "new"} banner={editing} />{editing && <Link href="/admin/banners" className="mt-2 inline-block text-sm text-brand-700">← Batal edit</Link>}</div>
      <div className="grid gap-4 md:grid-cols-2">{banners.map((b) => (
        <div key={b.id} className="card space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}<img src={b.image} alt={b.title} className="w-full rounded-lg" />
          <div className="flex items-center justify-between text-sm"><span><b>{b.title}</b> · urutan {b.sortOrder} · {b.isActive ? "Aktif" : "Nonaktif"}</span><span className="space-x-2"><Link href={`/admin/banners?edit=${b.id}`} className="btn-outline !px-3 !py-1">Edit</Link><ConfirmButton onConfirm={deleteBannerAction.bind(null, b.id)}>Hapus</ConfirmButton></span></div>
        </div>))}</div>
    </div>
  );
}
