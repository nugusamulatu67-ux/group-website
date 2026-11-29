import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  redirect(await getCurrentMember() ? "/dashboard" : "/login");
}
