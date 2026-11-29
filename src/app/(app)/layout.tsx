import { and, count, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { db } from "@/db";
import { announcements, subjects } from "@/db/schema";
import { getCurrentMember } from "@/lib/auth";
import { visibleSubjectCondition } from "@/lib/access";
import { isRestrictedMember } from "@/lib/permissions";
import { toMemberSummary } from "@/lib/member-summary";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const member = await getCurrentMember();
  if (!member) redirect("/login");
  const [[announcementResult], [subjectResult]] = await Promise.all([
    db.select({ value: count() }).from(announcements).where(and(eq(announcements.pinned, true), visibleSubjectCondition(member, announcements.subjectId))),
    db.select({ value: count() }).from(subjects).where(isRestrictedMember(member) ? visibleSubjectCondition(member, subjects.id) : and(eq(subjects.year, 3), eq(subjects.semester, 1))),
  ]);
  const summary = toMemberSummary(member);
  return <AppShell member={summary} announcementCount={announcementResult?.value ?? 0} subjectCount={subjectResult?.value ?? 0}>{children}</AppShell>;
}
