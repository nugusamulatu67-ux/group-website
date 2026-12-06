import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { AnnouncementsView } from "@/components/announcements/AnnouncementsView";
import { db } from "@/db";
import { announcements, members, subjects } from "@/db/schema";
import { requireMember } from "@/lib/auth";
import { getVisibleSubjects, visibleSubjectCondition } from "@/lib/access";
import { isRestrictedMember } from "@/lib/permissions";
import { toMemberSummary } from "@/lib/member-summary";

export const metadata: Metadata = { title: "Announcements" };
export const dynamic = "force-dynamic";

export default async function AnnouncementsPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const member = await requireMember();
  const params = await searchParams;
  const restricted = isRestrictedMember(member);
  const [subjectRows, items] = await Promise.all([
    getVisibleSubjects(member),
    db.select({
      id: announcements.id, title: announcements.title, body: announcements.body, category: announcements.category,
      subjectId: announcements.subjectId, subjectName: subjects.name, authorId: announcements.authorId,
      authorName: members.fullName, authorAvatarUpdatedAt: members.avatarUpdatedAt, pinned: announcements.pinned, createdAt: announcements.createdAt,
    }).from(announcements).leftJoin(subjects, eq(announcements.subjectId, subjects.id)).leftJoin(members, eq(announcements.authorId, members.id)).where(visibleSubjectCondition(member, announcements.subjectId)).orderBy(desc(announcements.pinned), desc(announcements.createdAt)),
  ]);
  const summary = toMemberSummary(member);
  return (
    <AnnouncementsView items={items} subjects={subjectRows} member={summary} startOpen={params.new === "1" && !restricted} />
  );
}
