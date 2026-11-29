import "server-only";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { members, projectMembers, projects, subjects } from "@/db/schema";
import { ClientError } from "./api";
import { visibleSubjectCondition, type AccessViewer } from "./access";
import { memberAvatarUrl } from "./avatars";
import type { MemberSummary, ProjectSummary } from "./types";

export async function getAllMembers(): Promise<MemberSummary[]> {
  const rows = await db.select({
    id: members.id,
    fullName: members.fullName,
    registrationNumber: members.registrationNumber,
    role: members.role,
    accessLevel: members.accessLevel,
    github: members.github,
    telegram: members.telegram,
    avatarUpdatedAt: members.avatarUpdatedAt,
    mustChangePassword: members.mustChangePassword,
  }).from(members).orderBy(members.fullName);
  return rows.map(({ avatarUpdatedAt, ...member }) => ({ ...member, avatarUrl: memberAvatarUrl({ id: member.id, avatarUpdatedAt }) }));
}

export async function getProjectSummaries(viewer: AccessViewer): Promise<ProjectSummary[]> {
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
  }).from(projects).leftJoin(subjects, eq(projects.subjectId, subjects.id)).where(visibleSubjectCondition(viewer, projects.subjectId)).orderBy(desc(projects.updatedAt));

  return Promise.all(rows.map(async (project) => {
    const team = await db.select({ id: members.id, fullName: members.fullName, avatarUpdatedAt: members.avatarUpdatedAt })
      .from(projectMembers).innerJoin(members, eq(projectMembers.memberId, members.id))
      .where(eq(projectMembers.projectId, project.id));
    const [lead] = team.length ? team.filter((member) => member.id === project.leadId) : await db.select({ id: members.id, fullName: members.fullName, avatarUpdatedAt: members.avatarUpdatedAt }).from(members).where(eq(members.id, project.leadId!)).limit(1);
    return {
      ...project,
      leadName: lead?.fullName ?? null,
      members: team.map((member) => ({ ...member, avatarUrl: memberAvatarUrl(member) })),
    };
  }));
}

export async function getProjectById(viewer: AccessViewer, id: string) {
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
  }).from(projects).leftJoin(subjects, eq(projects.subjectId, subjects.id)).where(and(eq(projects.id, id), visibleSubjectCondition(viewer, projects.subjectId))).limit(1);
  if (!project) return null;
  const team = await db.select({ id: members.id, fullName: members.fullName, registrationNumber: members.registrationNumber, avatarUpdatedAt: members.avatarUpdatedAt })
    .from(projectMembers).innerJoin(members, eq(projectMembers.memberId, members.id))
    .where(eq(projectMembers.projectId, id));
  return { ...project, members: team.map((member) => ({ ...member, avatarUrl: memberAvatarUrl(member) })) };
}

export async function validateProjectMemberIds(memberIds: string[]) {
  const uniqueIds = [...new Set(memberIds)];
  if (!uniqueIds.length) return [];
  const rows = await db.select({ id: members.id }).from(members).where(inArray(members.id, uniqueIds));
  if (rows.length !== uniqueIds.length) throw new ClientError("One or more selected team members no longer exist.", 400);
  return uniqueIds;
}

export async function canManageProject(member: AccessViewer, projectId: string) {
  if (member.role === "admin") return true;
  if (member.accessLevel === "restricted") return false;
  const [project] = await db.select({ leadId: projects.leadId }).from(projects).where(and(eq(projects.id, projectId), visibleSubjectCondition(member, projects.subjectId))).limit(1);
  if (!project) return false;
  if (project.leadId === member.id) return true;
  const assigned = await db.select({ memberId: projectMembers.memberId }).from(projectMembers)
    .where(eq(projectMembers.projectId, projectId));
  return assigned.some((row) => row.memberId === member.id);
}
