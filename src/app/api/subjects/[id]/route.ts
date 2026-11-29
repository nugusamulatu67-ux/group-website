import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { announcements, materials, projects, subjects } from "@/db/schema";
import { ClientError, errorResponse, handleMutation, readJson } from "@/lib/api";
import { subjectSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  try {
    await handleMutation(request, true);
    const { id } = await context.params;
    const data = await readJson(request, subjectSchema);
    await db.update(subjects).set({
      name: data.name,
      code: data.code.toUpperCase(),
      year: data.year,
      semester: data.semester,
      description: data.description || null,
      color: data.color ?? "sage",
    }).where(eq(subjects.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, context: Context) {
  try {
    await handleMutation(request, true);
    const { id } = await context.params;
    const [deleted] = await db.delete(subjects).where(and(
      eq(subjects.id, id),
      sql`not exists (select 1 from ${materials} where ${materials.subjectId} = ${subjects.id})`,
      sql`not exists (select 1 from ${announcements} where ${announcements.subjectId} = ${subjects.id})`,
      sql`not exists (select 1 from ${projects} where ${projects.subjectId} = ${subjects.id})`,
    )).returning({ id: subjects.id });
    if (!deleted) {
      const [subject] = await db.select({ id: subjects.id }).from(subjects).where(eq(subjects.id, id)).limit(1);
      if (!subject) return NextResponse.json({ error: "Subject not found." }, { status: 404 });
      throw new ClientError("Move or remove this subject's materials, announcements and projects before deleting it.", 409);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
