import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { errorResponse, handleMutation, readJson } from "@/lib/api";
import { subjectSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    await handleMutation(request, true);
    const data = await readJson(request, subjectSchema);
    const [created] = await db.insert(subjects).values({
      id: randomUUID(),
      name: data.name,
      code: data.code.toUpperCase(),
      year: data.year,
      semester: data.semester,
      description: data.description || null,
      color: data.color ?? "sage",
      createdAt: new Date().toISOString(),
    }).returning({ id: subjects.id });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) {
      return NextResponse.json({ error: "That subject code already exists in this semester." }, { status: 409 });
    }
    return errorResponse(error, 500);
  }
}
