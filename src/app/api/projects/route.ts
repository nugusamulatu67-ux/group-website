import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { projectMembers, projects } from "@/db/schema";
import { errorResponse, handleMutation, readJson } from "@/lib/api";
import { projectSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const member = await handleMutation(request);
    const data = await readJson(request, projectSchema);
    const now = new Date().toISOString();
    const leadId = data.leadId || member.id;
    const teamIds = [...new Set([...(data.memberIds ?? []), leadId])];
    const [created] = await db.insert(projects).values({
      id: randomUUID(),
      title: data.title,
      description: data.description,
      subjectId: data.subjectId || null,
      leadId,
      status: data.status ?? "planning",
      progress: data.progress ?? 0,
      dueDate: data.dueDate || null,
      createdAt: now,
      updatedAt: now,
    }).returning({ id: projects.id });
    if (teamIds.length) await db.insert(projectMembers).values(teamIds.map((memberId) => ({ projectId: created.id, memberId })));
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
