import type { Metadata } from "next";
import { NewsView } from "@/components/news/NewsView";
import { getTechNews } from "@/lib/news";

export const metadata: Metadata = { title: "Tech news" };
export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const items = await getTechNews();
  return <NewsView items={items} />;
}