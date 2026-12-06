import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { pollOptions, polls, pollVotes } from "@/db/schema";
import { ClientError, errorResponse, handleMutation, readJson, saved } from "@/lib/api";
import { assertCanWriteWorkspace, assertSubjectAccess } from "@/lib/access";
import { pollVoteSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  try {
    const member = await handleMutation(request);
    assertCanWriteWorkspace(member);
    const { id } = await context.params;
    const data = await readJson(request, pollVoteSchema);
    const [poll] = await db.select().from(polls).where(eq(polls.id, id)).limit(1);
    if (!poll) return NextResponse.json({ error: "Poll not found." }, { status: 404 });
    if (poll.closed) throw new ClientError("This poll is closed for voting.", 400);
    assertSubjectAccess(member, poll.subjectId);
    const [option] = await db.select({ id: pollOptions.id }).from(pollOptions)
      .where(and(eq(pollOptions.id, data.optionId), eq(pollOptions.pollId, id))).limit(1);
    if (!option) throw new ClientError("That option is not part of this poll.", 400);
    await db.insert(pollVotes).values({
      pollId: id,
      optionId: data.optionId,
      memberId: member.id,
      createdAt: new Date().toISOString(),
    }).onConflictDoUpdate({
      target: [pollVotes.pollId, pollVotes.memberId],
      set: { optionId: data.optionId },
    });
    return saved();
  } catch (error) {
    return errorResponse(error);
  }
}