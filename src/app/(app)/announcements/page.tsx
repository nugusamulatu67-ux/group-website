import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { AnnouncementsView } from "@/components/announcements/AnnouncementsView";
import { db } from "@/db";
import { announcements, members, subjects } from "@/db/schema";
import { requireMember } from "@/lib/auth";
import { getVisibleSubjects, visibleSubjectCondition } from "@/lib/access";
import { isRestrictedMember } from "@/lib/permissions";
import type { MemberSummary } from "@/lib/types";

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
      authorName: members.fullName, pinned: announcements.pinned, createdAt: announcements.createdAt,
    }).from(announcements).leftJoin(subjects, eq(announcements.subjectId, subjects.id)).leftJoin(members, eq(announcements.authorId, members.id)).where(visibleSubjectCondition(member, announcements.subjectId)).orderBy(desc(announcements.pinned), desc(announcements.createdAt)),
  ]);
  const summary: MemberSummary = { id: member.id, fullName: member.fullName, registrationNumber: member.registrationNumber, role: member.role, accessLevel: member.accessLevel, github: member.github, telegram: member.telegram, mustChangePassword: member.mustChangePassword };
  return (
    <>
      <div className="page-intro"><div><span className="eyebrow">Group noticeboard</span><h2 className="page-title">Stay in the loop.</h2><p className="page-subtitle">{restricted ? "Updates from the subjects your admin has shared with you." : "Important updates, reminders and deadlines — without digging through endless chat messages."}</p></div><div className="page-actions">{restricted ? <span className="badge badge-orange">Read-only access</span> : <Link href="?new=1" className="btn btn-primary"><Plus />New announcement</Link>}</div></div>
      <AnnouncementsView items={items} subjects={subjectRows} member={summary} startOpen={params.new === "1" && !restricted} />
    </>
  );
}
