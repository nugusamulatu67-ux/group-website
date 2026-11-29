import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { announcements } from "@/db/schema";
import { errorResponse, handleMutation, readJson } from "@/lib/api";
import { announcementSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const member = await handleMutation(request);
    const data = await readJson(request, announcementSchema);
    const [created] = await db.insert(announcements).values({
      id: randomUUID(),
      title: data.title,
      body: data.body,
      category: data.category,
      subjectId: data.subjectId || null,
      authorId: member.id,
      pinned: member.role === "admin" && data.pinned === true,
      createdAt: new Date().toISOString(),
    }).returning({ id: announcements.id });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
