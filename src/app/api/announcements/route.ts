import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { announcements, subjects } from "@/db/schema";
import { errorResponse, handleMutation, readJson, saved } from "@/lib/api";
import { assertCanWriteWorkspace, validateSubjectAccess } from "@/lib/access";
import { announcementSchema } from "@/lib/validation";
import { escapeTelegramHtml, notifyTelegram } from "@/lib/telegram";

export async function POST(request: Request) {
  try {
    const member = await handleMutation(request);
    assertCanWriteWorkspace(member);
    const data = await readJson(request, announcementSchema);
    const subjectId = await validateSubjectAccess(member, data.subjectId);
    const [created] = await db.insert(announcements).values({
      id: randomUUID(),
      title: data.title,
      body: data.body,
      category: data.category,
      subjectId,
      authorId: member.id,
      pinned: member.role === "admin" && data.pinned === true,
      createdAt: new Date().toISOString(),
    }).returning({ id: announcements.id });

    const [subject] = subjectId
      ? await db.select({ code: subjects.code }).from(subjects).where(eq(subjects.id, subjectId)).limit(1)
      : [];
    const origin = new URL(request.url).origin;
    const label = subject ? `${subject.code} · ` : "";
    const message = [
      `<b>${escapeTelegramHtml(label + data.title)}</b>`,
      escapeTelegramHtml(data.body),
      `<a href="${origin}/announcements">${origin}/announcements</a>`,
    ].join("\n");
    await notifyTelegram(message);

    return saved(created, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
