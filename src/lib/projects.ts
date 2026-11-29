import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { members, projectMembers, projects, subjects } from "@/db/schema";
import type { MemberSummary, ProjectSummary } from "./types";

export async function getAllMembers(): Promise<MemberSummary[]> {
  return db.select({
    id: members.id,
    fullName: members.fullName,
    registrationNumber: members.registrationNumber,
    role: members.role,
    github: members.github,
    telegram: members.telegram,
    mustChangePassword: members.mustChangePassword,
  }).from(members).orderBy(members.fullName);
}

export async function getProjectSummaries(): Promise<ProjectSummary[]> {
  const rows = await db.select({
    id: projects.id,
    title: projects.title,
    description: projects.description,
    subjectId: projects.subjectId,
    subjectName: subjects.name,
    subjectCode: subjects.code,
    leadId: projects.leadId,
    status: projects.status,
    progress: projects.progress,
    dueDate: projects.dueDate,
  }).from(projects).leftJoin(subjects, eq(projects.subjectId, subjects.id)).orderBy(desc(projects.updatedAt));

  return Promise.all(rows.map(async (project) => {
    const team = await db.select({ id: members.id, fullName: members.fullName })
      .from(projectMembers).innerJoin(members, eq(projectMembers.memberId, members.id))
      .where(eq(projectMembers.projectId, project.id));
    const [lead] = team.length ? team.filter((member) => member.id === project.leadId) : await db.select({ id: members.id, fullName: members.fullName }).from(members).where(eq(members.id, project.leadId!)).limit(1);
    return {
      ...project,
      leadName: lead?.fullName ?? null,
      members: team,
    };
  }));
}

export async function getProjectById(id: string) {
  const [project] = await db.select({
    id: projects.id,
    title: projects.title,
    description: projects.description,
    subjectId: projects.subjectId,
    subjectName: subjects.name,
    subjectCode: subjects.code,
    leadId: projects.leadId,
    status: projects.status,
    progress: projects.progress,
    dueDate: projects.dueDate,
    createdAt: projects.createdAt,
    updatedAt: projects.updatedAt,
  }).from(projects).leftJoin(subjects, eq(projects.subjectId, subjects.id)).where(eq(projects.id, id)).limit(1);
  if (!project) return null;
  const team = await db.select({ id: members.id, fullName: members.fullName, registrationNumber: members.registrationNumber })
    .from(projectMembers).innerJoin(members, eq(projectMembers.memberId, members.id))
    .where(eq(projectMembers.projectId, id));
  return { ...project, members: team };
}

export async function canManageProject(member: MemberSummary, projectId: string) {
  if (member.role === "admin") return true;
  const [project] = await db.select({ leadId: projects.leadId }).from(projects).where(eq(projects.id, projectId)).limit(1);
  if (project?.leadId === member.id) return true;
  const assigned = await db.select({ memberId: projectMembers.memberId }).from(projectMembers)
    .where(eq(projectMembers.projectId, projectId));
  return assigned.some((row) => row.memberId === member.id);
}
