import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ProjectBoard } from "@/components/projects/ProjectBoard";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { requireMember } from "@/lib/auth";
import { getAllMembers, getProjectSummaries } from "@/lib/projects";
import type { MemberSummary } from "@/lib/types";

export const metadata: Metadata = { title: "Projects" };
export const dynamic = "force-dynamic";

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ new?: string; subjectId?: string }> }) {
  const member = await requireMember();
  const params = await searchParams;
  const [projects, subjectRows, teamMembers] = await Promise.all([getProjectSummaries(), db.select().from(subjects).orderBy(subjects.year, subjects.semester, subjects.code), getAllMembers()]);
  const summary: MemberSummary = { id: member.id, fullName: member.fullName, registrationNumber: member.registrationNumber, role: member.role, github: member.github, telegram: member.telegram, mustChangePassword: member.mustChangePassword };
  return (
    <>
      <div className="page-intro"><div><span className="eyebrow">From plan to done</span><h2 className="page-title">Projects that keep moving.</h2><p className="page-subtitle">Give every assignment a clear owner, a realistic deadline and a visible path to completion.</p></div><div className="page-actions"><Link href={`?new=1${params.subjectId ? `&subjectId=${encodeURIComponent(params.subjectId)}` : ""}`} className="btn btn-primary"><Plus />New project</Link></div></div>
      <ProjectBoard projects={projects} subjects={subjectRows} members={teamMembers} currentMember={summary} startOpen={params.new === "1"} defaultSubjectId={params.subjectId} />
    </>
  );
}
