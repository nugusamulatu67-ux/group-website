import "server-only";
import { eq, inArray, sql, type AnyColumn, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { memberAllowedSubjects, subjects } from "@/db/schema";
import { ClientError } from "./api";
import { isRestrictedMember } from "./permissions";
import type { AccessContext } from "./types";

export type AccessViewer = AccessContext & { id: string; role: "admin" | "member" };

export function visibleSubjectCondition(viewer: AccessViewer, column: AnyColumn): SQL | undefined {
  if (!isRestrictedMember(viewer)) return undefined;
  if (!viewer.allowedSubjectIds.length) return sql`0`;
  return inArray(column, viewer.allowedSubjectIds);
}

export function canAccessSubject(viewer: AccessViewer, subjectId: string | null) {
  if (!isRestrictedMember(viewer)) return true;
  return Boolean(subjectId && viewer.allowedSubjectIds.includes(subjectId));
}

export function assertCanWriteWorkspace(viewer: AccessViewer) {
  if (isRestrictedMember(viewer)) throw new ClientError("Restricted members have read-only access.", 403);
}

export function assertSubjectAccess(viewer: AccessViewer, subjectId: string | null) {
  if (!canAccessSubject(viewer, subjectId)) throw new ClientError("You do not have access to this subject.", 403);
}

export async function validateSubjectAccess(viewer: AccessViewer, subjectId?: string) {
  const normalized = subjectId?.trim() || null;
  if (normalized) {
    const [subject] = await db.select({ id: subjects.id }).from(subjects).where(eq(subjects.id, normalized)).limit(1);
    if (!subject) throw new ClientError("Subject not found.", 404);
  }
  assertSubjectAccess(viewer, normalized);
  return normalized;
}

export async function getVisibleSubjects(viewer: AccessViewer) {
  return db.select().from(subjects).where(visibleSubjectCondition(viewer, subjects.id)).orderBy(subjects.year, subjects.semester, subjects.code);
}

export async function validateAllowedSubjectIds(subjectIds: string[]) {
  const uniqueIds = [...new Set(subjectIds)];
  if (!uniqueIds.length) return [];
  const rows = await db.select({ id: subjects.id }).from(subjects).where(inArray(subjects.id, uniqueIds));
  if (rows.length !== uniqueIds.length) throw new ClientError("One or more selected subjects no longer exist.", 400);
  return uniqueIds;
}
