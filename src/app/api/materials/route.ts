import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { materials } from "@/db/schema";
import { errorResponse, handleMutation, readJson } from "@/lib/api";
import { materialSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const member = await handleMutation(request);
    const data = await readJson(request, materialSchema);
    const [created] = await db.insert(materials).values({
      id: randomUUID(),
      title: data.title,
      description: data.description || null,
      url: data.url || null,
      subjectId: data.subjectId || null,
      authorId: member.id,
      createdAt: new Date().toISOString(),
    }).returning({ id: materials.id });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
