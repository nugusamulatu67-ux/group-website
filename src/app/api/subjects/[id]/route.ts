import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { errorResponse, handleMutation, readJson } from "@/lib/api";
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
    await db.delete(subjects).where(eq(subjects.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
