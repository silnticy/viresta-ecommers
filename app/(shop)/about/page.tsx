export const metadata = { title: "Tentang Kami" };
export default function About() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-12">
      <h1 className="text-3xl font-bold text-brand-900">Tentang VIRESTA</h1>
      <p>VIRESTA adalah toko online supermarket modern yang menghadirkan buah, sayur, daging, ayam, dan kebutuhan harian berkualitas langsung ke rumah Anda.</p>
      <p>Kami memilih produk segar setiap hari, menjaga rantai dingin, dan memastikan setiap pesanan diproses dengan transparan: dari verifikasi pembayaran hingga pengiriman.</p>
      <div className="grid gap-4 sm:grid-cols-3">{[["Segar", "Dipilih dan diperiksa setiap hari"], ["Higienis", "Penanganan dan penyimpanan terjaga"], ["Terpercaya", "Pembayaran diverifikasi manual"]].map(([t, d]) => <div key={t} className="card"><p className="font-bold text-brand-800">{t}</p><p className="text-sm text-neutral-600">{d}</p></div>)}</div>
    </div>
  );
}
