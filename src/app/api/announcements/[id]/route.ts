import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { announcements } from "@/db/schema";
import { ClientError, errorResponse, handleMutation, readJson } from "@/lib/api";
import { announcementSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  try {
    const member = await handleMutation(request);
    const { id } = await context.params;
    const data = await readJson(request, announcementSchema);
    const [existing] = await db.select().from(announcements).where(eq(announcements.id, id)).limit(1);
    if (!existing) return NextResponse.json({ error: "Announcement not found." }, { status: 404 });
    if (existing.authorId !== member.id && member.role !== "admin") throw new ClientError("Only the author or an admin can edit this announcement.", 403);
    await db.update(announcements).set({
      title: data.title,
      body: data.body,
      category: data.category,
      subjectId: data.subjectId || null,
      pinned: member.role === "admin" ? data.pinned === true : existing.pinned,
    }).where(eq(announcements.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, context: Context) {
  try {
    const member = await handleMutation(request);
    const { id } = await context.params;
    const [existing] = await db.select().from(announcements).where(eq(announcements.id, id)).limit(1);
    if (!existing) return NextResponse.json({ error: "Announcement not found." }, { status: 404 });
    if (existing.authorId !== member.id && member.role !== "admin") throw new ClientError("Only the author or an admin can remove this announcement.", 403);
    await db.delete(announcements).where(eq(announcements.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
