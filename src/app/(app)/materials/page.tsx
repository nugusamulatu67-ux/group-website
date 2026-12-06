import type { Metadata } from "next";
import { MaterialsView } from "@/components/materials/MaterialsView";
import { db } from "@/db";
import { materials, members, subjects } from "@/db/schema";
import { requireMember } from "@/lib/auth";
import { getVisibleSubjects, visibleSubjectCondition } from "@/lib/access";
import { isRestrictedMember } from "@/lib/permissions";
import { toMemberSummary } from "@/lib/member-summary";
import { desc, eq } from "drizzle-orm";

export const metadata: Metadata = { title: "Study materials" };
export const dynamic = "force-dynamic";

export default async function MaterialsPage({ searchParams }: { searchParams: Promise<{ subjectId?: string; new?: string }> }) {
  const member = await requireMember();
  const params = await searchParams;
  const restricted = isRestrictedMember(member);
  const [allSubjects, items] = await Promise.all([
    getVisibleSubjects(member),
    db.select({
      id: materials.id, title: materials.title, description: materials.description, url: materials.url,
      subjectId: materials.subjectId, subjectName: subjects.name, subjectCode: subjects.code,
      authorName: members.fullName, authorId: materials.authorId, authorAvatarUpdatedAt: members.avatarUpdatedAt, createdAt: materials.createdAt,
    }).from(materials).leftJoin(subjects, eq(materials.subjectId, subjects.id)).leftJoin(members, eq(materials.authorId, members.id)).where(visibleSubjectCondition(member, materials.subjectId)).orderBy(desc(materials.createdAt)),
  ]);
  const initialSubjectId = params.subjectId && allSubjects.some((subject) => subject.id === params.subjectId) ? params.subjectId : undefined;
  const summary = toMemberSummary(member);
  return (
    <MaterialsView items={items} subjects={allSubjects} member={summary} initialSubjectId={initialSubjectId} startOpen={params.new === "1" && !restricted} />
  );
}
