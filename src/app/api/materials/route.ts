import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { materials } from "@/db/schema";
import { errorResponse, handleMutation, readJson, saved } from "@/lib/api";
import { assertCanWriteWorkspace, validateSubjectAccess } from "@/lib/access";
import { materialSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const member = await handleMutation(request);
    assertCanWriteWorkspace(member);
    const data = await readJson(request, materialSchema);
    const subjectId = await validateSubjectAccess(member, data.subjectId);
    const [created] = await db.insert(materials).values({
      id: randomUUID(),
      title: data.title,
      description: data.description || null,
      url: data.url || null,
      subjectId,
      authorId: member.id,
      createdAt: new Date().toISOString(),
    }).returning({ id: materials.id });
    return saved(created, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
