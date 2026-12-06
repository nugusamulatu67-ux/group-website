import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { pollOptions, polls } from "@/db/schema";
import { errorResponse, handleMutation, readJson, saved } from "@/lib/api";
import { assertCanWriteWorkspace, validateSubjectAccess } from "@/lib/access";
import { pollSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const member = await handleMutation(request);
    assertCanWriteWorkspace(member);
    const data = await readJson(request, pollSchema);
    const subjectId = await validateSubjectAccess(member, data.subjectId);
    const options = data.options.map((option) => option.trim()).filter(Boolean);
    const created = await db.transaction(async (tx) => {
      const [row] = await tx.insert(polls).values({
        id: randomUUID(),
        question: data.question,
        subjectId,
        authorId: member.id,
        createdAt: new Date().toISOString(),
      }).returning({ id: polls.id });
      await tx.insert(pollOptions).values(options.map((text, index) => ({
        id: randomUUID(),
        pollId: row.id,
        text,
        position: index,
      })));
      return row;
    });
    return saved(created, 201);
  } catch (error) {
    return errorResponse(error);
  }
}