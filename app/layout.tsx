import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: { default: "VIRESTA – Premium Online Freshmart", template: "%s | VIRESTA" }, description: "Belanja buah, sayur, daging, dan kebutuhan harian segar secara online." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body>{children}</body></html>;
}
