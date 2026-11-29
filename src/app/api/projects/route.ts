import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { projectMembers, projects } from "@/db/schema";
import { errorResponse, handleMutation, readJson } from "@/lib/api";
import { assertCanWriteWorkspace, validateSubjectAccess } from "@/lib/access";
import { validateProjectMemberIds } from "@/lib/projects";
import { projectSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const member = await handleMutation(request);
    assertCanWriteWorkspace(member);
    const data = await readJson(request, projectSchema);
    const now = new Date().toISOString();
    const subjectId = await validateSubjectAccess(member, data.subjectId);
    const leadId = data.leadId || member.id;
    const teamIds = await validateProjectMemberIds([...(data.memberIds ?? []), leadId]);
    const created = await db.transaction(async (tx) => {
      const [row] = await tx.insert(projects).values({
        id: randomUUID(),
        title: data.title,
        description: data.description,
        subjectId,
        leadId,
        status: data.status ?? "planning",
        progress: data.progress ?? 0,
        dueDate: data.dueDate || null,
        createdAt: now,
        updatedAt: now,
      }).returning({ id: projects.id });
      await tx.insert(projectMembers).values(teamIds.map((memberId) => ({ projectId: row.id, memberId })));
      return row;
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
