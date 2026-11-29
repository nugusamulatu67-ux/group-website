import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { MaterialsView } from "@/components/materials/MaterialsView";
import { db } from "@/db";
import { materials, members, subjects } from "@/db/schema";
import { requireMember } from "@/lib/auth";
import { getVisibleSubjects, visibleSubjectCondition } from "@/lib/access";
import { isRestrictedMember } from "@/lib/permissions";
import { desc, eq } from "drizzle-orm";
import type { MemberSummary } from "@/lib/types";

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
      authorName: members.fullName, authorId: materials.authorId, createdAt: materials.createdAt,
    }).from(materials).leftJoin(subjects, eq(materials.subjectId, subjects.id)).leftJoin(members, eq(materials.authorId, members.id)).where(visibleSubjectCondition(member, materials.subjectId)).orderBy(desc(materials.createdAt)),
  ]);
  const initialSubjectId = params.subjectId && allSubjects.some((subject) => subject.id === params.subjectId) ? params.subjectId : undefined;
  const summary: MemberSummary = { id: member.id, fullName: member.fullName, registrationNumber: member.registrationNumber, role: member.role, accessLevel: member.accessLevel, github: member.github, telegram: member.telegram, mustChangePassword: member.mustChangePassword };
  return (
    <>
      <div className="page-intro"><div><span className="eyebrow">Shared knowledge</span><h2 className="page-title">Your group&apos;s study library.</h2><p className="page-subtitle">{restricted ? "Study resources from the subjects your admin has shared with you." : "Notes, references and links that make learning together easier. Share something useful today."}</p></div><div className="page-actions">{restricted ? <span className="badge badge-orange">Read-only access</span> : <Link href={`?new=1${params.subjectId ? `&subjectId=${encodeURIComponent(params.subjectId)}` : ""}`} className="btn btn-primary"><Plus />Add material</Link>}</div></div>
      <MaterialsView items={items} subjects={allSubjects} member={summary} initialSubjectId={initialSubjectId} startOpen={params.new === "1" && !restricted} />
    </>
  );
}
