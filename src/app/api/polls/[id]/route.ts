import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { polls } from "@/db/schema";
import { ClientError, errorResponse, handleMutation, readJson, saved } from "@/lib/api";
import { assertCanWriteWorkspace } from "@/lib/access";
import { z } from "zod";

type Context = { params: Promise<{ id: string }> };

const closeSchema = z.object({ closed: z.boolean() });

export async function PATCH(request: Request, context: Context) {
  try {
    const member = await handleMutation(request);
    assertCanWriteWorkspace(member);
    const { id } = await context.params;
    const data = await readJson(request, closeSchema);
    const [existing] = await db.select().from(polls).where(eq(polls.id, id)).limit(1);
    if (!existing) return NextResponse.json({ error: "Poll not found." }, { status: 404 });
    if (existing.authorId !== member.id && member.role !== "admin") {
      throw new ClientError("Only the author or an admin can change this poll.", 403);
    }
    await db.update(polls).set({ closed: data.closed }).where(eq(polls.id, id));
    return saved();
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, context: Context) {
  try {
    const member = await handleMutation(request);
    assertCanWriteWorkspace(member);
    const { id } = await context.params;
    const [existing] = await db.select().from(polls).where(eq(polls.id, id)).limit(1);
    if (!existing) return NextResponse.json({ error: "Poll not found." }, { status: 404 });
    if (existing.authorId !== member.id && member.role !== "admin") {
      throw new ClientError("Only the author or an admin can remove this poll.", 403);
    }
    await db.delete(polls).where(eq(polls.id, id));
    return saved();
  } catch (error) {
    return errorResponse(error);
  }
}