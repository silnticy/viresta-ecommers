import { Navbar } from "@/components/customer/Navbar";
import { Footer } from "@/components/customer/Footer";
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <><Navbar /><main className="min-h-[60vh]">{children}</main><Footer /></>;
}
