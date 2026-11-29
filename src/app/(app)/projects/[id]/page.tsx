import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft, BookOpen, CalendarDays, CheckCircle2, Flag, Users } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { MilestonePanel } from "@/components/projects/MilestonePanel";
import { ProjectDetailActions } from "@/components/projects/ProjectDetailActions";
import { db } from "@/db";
import { milestones } from "@/db/schema";
import { requireMember } from "@/lib/auth";
import { getVisibleSubjects } from "@/lib/access";
import { isRestrictedMember } from "@/lib/permissions";
import { formatDate, formatRegistration, projectStatuses } from "@/lib/format";
import { canManageProject, getAllMembers, getProjectById } from "@/lib/projects";
import type { MemberSummary, ProjectSummary } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const member = await requireMember();
  const { id } = await params;
  const project = await getProjectById(member, id);
  return { title: project?.title ?? "Project" };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const restricted = isRestrictedMember(member);
  const { id } = await params;
  const project = await getProjectById(member, id);
  if (!project) notFound();
  const [projectMilestones, allSubjects, members] = await Promise.all([
    db.select().from(milestones).where(eq(milestones.projectId, id)).orderBy(asc(milestones.completed), asc(milestones.createdAt)),
    getVisibleSubjects(member),
    restricted ? Promise.resolve([]) : getAllMembers(),
  ]);
  const currentMember: MemberSummary = { id: member.id, fullName: member.fullName, registrationNumber: member.registrationNumber, role: member.role, accessLevel: member.accessLevel, github: member.github, telegram: member.telegram, mustChangePassword: member.mustChangePassword };
  const canManage = await canManageProject(member, id);
  const summary: ProjectSummary = { ...project, leadName: project.members.find((person) => person.id === project.leadId)?.fullName ?? null, members: project.members };
  const status = projectStatuses.find((item) => item.value === project.status)!;
  return (
    <>
      <Link href="/projects" className="text-link" style={{ marginBottom: 20 }}><ArrowLeft />Back to projects</Link>
      <section className="project-detail-hero">
        <ProjectDetailActions project={summary} subjects={allSubjects} members={members} currentMember={currentMember} canManage={canManage} />
        <span className="eyebrow">{project.subjectCode ?? "Group project"} · {status.label}</span>
        <h1>{project.title}</h1>
        <p>{project.description}</p>
        <div className="project-detail-meta"><span><CalendarDays />{formatDate(project.dueDate)}</span><span><Users />{project.members.length} team {project.members.length === 1 ? "member" : "members"}</span><span><Flag />Last updated {formatDate(project.updatedAt.slice(0, 10))}</span>{project.subjectId && <Link href={`/subjects/${project.subjectId}`}><BookOpen size={14} />View subject</Link>}</div>
      </section>
      <div className="project-detail-grid">
        <MilestonePanel projectId={project.id} initialMilestones={projectMilestones} canManage={canManage} />
        <aside>
          <section className="card project-side-panel"><h3>Project progress</h3><div className="project-progress-number">{project.progress}%</div><div className="progress-track" style={{ height: 8, marginBottom: 10 }}><span style={{ width: `${project.progress}%` }} /></div><span className={`badge badge-${project.status === "completed" ? "green" : project.status === "review" ? "purple" : project.status === "in_progress" ? "orange" : ""}`}>{project.status === "completed" && <CheckCircle2 />}{status.label}</span></section>
          <section className="card project-side-panel"><h3>Project team</h3><div className="project-team-list">{project.members.map((person) => <div className="project-team-person" key={person.id}><Avatar name={person.fullName} size="md" /><div><strong>{person.fullName}</strong><span>{formatRegistration(person.registrationNumber)}{person.id === project.leadId ? " · Project lead" : ""}</span></div></div>)}</div></section>
        </aside>
      </div>
    </>
  );
}
