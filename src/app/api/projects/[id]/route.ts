import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { projectMembers, projects } from "@/db/schema";
import { ClientError, errorResponse, handleMutation, readJson } from "@/lib/api";
import { canManageProject, validateProjectMemberIds } from "@/lib/projects";
import { assertCanWriteWorkspace, validateSubjectAccess } from "@/lib/access";
import { projectSchema } from "@/lib/validation";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  try {
    const member = await handleMutation(request);
    assertCanWriteWorkspace(member);
    const { id } = await context.params;
    if (!await canManageProject(member, id)) throw new ClientError("Only the project lead, assigned team or an admin can update this project.", 403);
    const data = await readJson(request, projectSchema);
    const subjectId = await validateSubjectAccess(member, data.subjectId);
    const leadId = data.leadId || member.id;
    const teamIds = await validateProjectMemberIds([...(data.memberIds ?? []), leadId]);
    await db.transaction(async (tx) => {
      await tx.update(projects).set({
        title: data.title,
        description: data.description,
        subjectId,
        leadId,
        status: data.status ?? "planning",
        progress: data.status === "completed" ? 100 : data.progress ?? 0,
        dueDate: data.dueDate || null,
        updatedAt: new Date().toISOString(),
      }).where(eq(projects.id, id));
      await tx.delete(projectMembers).where(eq(projectMembers.projectId, id));
      await tx.insert(projectMembers).values(teamIds.map((memberId) => ({ projectId: id, memberId })));
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, context: Context) {
  try {
    const member = await handleMutation(request);
    assertCanWriteWorkspace(member);
    const { id } = await context.params;
    if (!await canManageProject(member, id)) throw new ClientError("Only the project lead, assigned team or an admin can remove this project.", 403);
    await db.delete(projects).where(eq(projects.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
