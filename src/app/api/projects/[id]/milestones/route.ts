import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { milestones } from "@/db/schema";
import { ClientError, errorResponse, handleMutation, readJson, saved } from "@/lib/api";
import { canManageProject } from "@/lib/projects";
import { milestoneSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  try {
    const member = await handleMutation(request);
    const { id } = await context.params;
    if (!await canManageProject(member, id)) throw new ClientError("Only the project lead, assigned team or an admin can add milestones.", 403);
    const data = await readJson(request, milestoneSchema);
    const [created] = await db.insert(milestones).values({
      id: randomUUID(),
      projectId: id,
      title: data.title,
      dueDate: data.dueDate || null,
      createdAt: new Date().toISOString(),
    }).returning({ id: milestones.id, title: milestones.title, completed: milestones.completed, dueDate: milestones.dueDate });
    return saved(created, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
