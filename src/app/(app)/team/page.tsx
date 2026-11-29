import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TeamView } from "@/components/team/TeamView";
import { db } from "@/db";
import { memberAllowedSubjects, subjects } from "@/db/schema";
import { requireMember } from "@/lib/auth";
import { isRestrictedMember } from "@/lib/permissions";
import { getAllMembers } from "@/lib/projects";
import type { MemberAdminSummary, MemberSummary, SubjectSummary } from "@/lib/types";

export const metadata: Metadata = { title: "Our team" };
export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const member = await requireMember();
  if (isRestrictedMember(member)) notFound();
  const [members, allSubjects, grants] = await Promise.all([
    getAllMembers(),
    member.role === "admin" ? db.select().from(subjects).orderBy(subjects.year, subjects.semester, subjects.code) : Promise.resolve([]),
    member.role === "admin" ? db.select().from(memberAllowedSubjects) : Promise.resolve([]),
  ]);
  const teamMembers: MemberAdminSummary[] = members.map((entry) => ({
    ...entry,
    allowedSubjectIds: grants.filter((grant) => grant.memberId === entry.id).map((grant) => grant.subjectId),
  }));
  const currentMember: MemberSummary = { id: member.id, fullName: member.fullName, registrationNumber: member.registrationNumber, role: member.role, accessLevel: member.accessLevel, github: member.github, telegram: member.telegram, mustChangePassword: member.mustChangePassword };
  return (
    <>
      <div className="page-intro"><div><span className="eyebrow">The people behind the work</span><h2 className="page-title">Better, together.</h2><p className="page-subtitle">Meet your study crew. Admins can add members for larger assignments and keep everyone&apos;s GitHub and Telegram details up to date.</p></div><div className="page-actions">{member.role === "admin" && <span className="badge badge-admin">Admin-managed profiles</span>}</div></div>
      <TeamView members={teamMembers} currentMember={currentMember} isAdmin={member.role === "admin"} subjects={allSubjects as SubjectSummary[]} />
    </>
  );
}
