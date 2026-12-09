import { redirect } from "next/navigation";
export default function Category({ params }: { params: { slug: string } }) { redirect(`/shop?category=${encodeURIComponent(params.slug)}`); }
