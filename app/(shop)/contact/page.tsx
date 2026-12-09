import { Mail, MapPin, MessageCircle } from "lucide-react";
import { getSettings } from "@/lib/settings";
export const metadata = { title: "Kontak" };
export default async function Contact() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-12">
      <h1 className="text-3xl font-bold text-brand-900">Hubungi Kami</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <a href={`mailto:${s.storeEmail}`} className="card hover:border-brand-400"><Mail className="mb-2 text-brand-700" /><p className="font-semibold">Email</p><p className="text-sm">{s.storeEmail}</p></a>
        <a href={`https://wa.me/${s.storePhone}`} target="_blank" rel="noreferrer" className="card hover:border-brand-400"><MessageCircle className="mb-2 text-brand-700" /><p className="font-semibold">WhatsApp</p><p className="text-sm">+{s.storePhone}</p></a>
        <div className="card"><MapPin className="mb-2 text-brand-700" /><p className="font-semibold">Alamat</p><p className="text-sm">{s.storeAddress}</p></div>
      </div>
    </div>
  );
}
