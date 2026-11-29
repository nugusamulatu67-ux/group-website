import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { milestones } from "@/db/schema";
import { errorResponse, handleMutation, readJson } from "@/lib/api";
import { assertCanWriteWorkspace } from "@/lib/access";
import { canManageProject } from "@/lib/projects";
import { z } from "zod";

type Context = { params: Promise<{ id: string }> };
const updateSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  completed: z.boolean().optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
});

async function milestoneAccess(request: Request, id: string) {
  const member = await handleMutation(request);
  assertCanWriteWorkspace(member);
  const [milestone] = await db.select().from(milestones).where(eq(milestones.id, id)).limit(1);
  if (!milestone) return { error: NextResponse.json({ error: "Milestone not found." }, { status: 404 }) };
  if (!await canManageProject(member, milestone.projectId)) return { error: NextResponse.json({ error: "You cannot update this project." }, { status: 403 }) };
  return { milestone };
}

export async function PATCH(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const access = await milestoneAccess(request, id);
    if (access.error) return access.error;
    const data = await readJson(request, updateSchema);
    await db.update(milestones).set({
      ...(data.title ? { title: data.title } : {}),
      ...(data.completed !== undefined ? { completed: data.completed } : {}),
      ...(data.dueDate !== undefined ? { dueDate: data.dueDate || null } : {}),
    }).where(eq(milestones.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const access = await milestoneAccess(request, id);
    if (access.error) return access.error;
    await db.delete(milestones).where(eq(milestones.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
