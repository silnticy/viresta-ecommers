import { getSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/CrudForms";
export const dynamic = "force-dynamic";
export const metadata = { title: "Pengaturan" };
export default async function AdminSettings() {
  return <div className="space-y-4"><h1 className="text-2xl font-bold text-brand-900">Pengaturan Toko</h1><SettingsForm s={await getSettings()} /></div>;
}
