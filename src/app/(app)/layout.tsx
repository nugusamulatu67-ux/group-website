import { and, count, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { db } from "@/db";
import { announcements, subjects } from "@/db/schema";
import { getCurrentMember } from "@/lib/auth";
import type { MemberSummary } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const member = await getCurrentMember();
  if (!member) redirect("/login");
  const [[announcementResult], [subjectResult]] = await Promise.all([
    db.select({ value: count() }).from(announcements).where(eq(announcements.pinned, true)),
    db.select({ value: count() }).from(subjects).where(and(eq(subjects.year, 3), eq(subjects.semester, 1))),
  ]);
  const summary: MemberSummary = {
    id: member.id,
    fullName: member.fullName,
    registrationNumber: member.registrationNumber,
    role: member.role,
    github: member.github,
    telegram: member.telegram,
    mustChangePassword: member.mustChangePassword,
  };
  return <AppShell member={summary} announcementCount={announcementResult?.value ?? 0} subjectCount={subjectResult?.value ?? 0}>{children}</AppShell>;
}
