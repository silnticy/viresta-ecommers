"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Banner = { id: string; title: string; image: string; link: string };

export function HeroSlider({ banners }: { banners: Banner[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (banners.length <= 1) return;
    const t = setInterval(() => setI((p) => (p + 1) % banners.length), 4000);
    return () => clearInterval(t);
  }, [banners.length]);
  if (banners.length === 0) {
    return <div className="flex h-64 min-w-full items-center justify-center rounded-3xl bg-brand-800 text-2xl font-bold text-white">Selamat datang di VIRESTA</div>;
  }
  return (
    <div className="relative overflow-hidden rounded-3xl">
      <div className="flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${i * 100}%)` }}>
        {banners.map((b) => (
          <Link key={b.id} href={b.link} className="relative block min-w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.image} alt={b.title} className="h-[220px] w-full object-cover sm:h-[340px] lg:h-[420px]" />
          </Link>
        ))}
      </div>
      {banners.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
          {banners.map((b, idx) => (
            <button key={b.id} aria-label={`Slide ${idx + 1}`} onClick={() => setI(idx)} className={`h-2.5 rounded-full transition-all ${i === idx ? "w-7 bg-white" : "w-2.5 bg-white/60"}`} />
          ))}
        </div>
      )}
    </div>
  );
}
