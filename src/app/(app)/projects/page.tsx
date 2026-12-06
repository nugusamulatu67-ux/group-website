import type { Metadata } from "next";
import { ProjectBoard } from "@/components/projects/ProjectBoard";
import { requireMember } from "@/lib/auth";
import { getVisibleSubjects } from "@/lib/access";
import { isRestrictedMember } from "@/lib/permissions";
import { toMemberSummary } from "@/lib/member-summary";
import { getAllMembers, getProjectSummaries } from "@/lib/projects";

export const metadata: Metadata = { title: "Projects" };
export const dynamic = "force-dynamic";

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ new?: string; subjectId?: string }> }) {
  const member = await requireMember();
  const params = await searchParams;
  const restricted = isRestrictedMember(member);
  const [projects, subjectRows, teamMembers] = await Promise.all([getProjectSummaries(member), getVisibleSubjects(member), restricted ? Promise.resolve([]) : getAllMembers()]);
  const summary = toMemberSummary(member);
  return (
    <ProjectBoard projects={projects} subjects={subjectRows} members={teamMembers} currentMember={summary} startOpen={params.new === "1" && !restricted} defaultSubjectId={params.subjectId} />
  );
}
