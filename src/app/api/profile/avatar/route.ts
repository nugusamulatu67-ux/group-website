import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import { ClientError, errorResponse, handleMutation, readJson } from "@/lib/api";
import { parseAvatarDataUrl } from "@/lib/avatar-data";
import { memberAvatarUrl } from "@/lib/avatars";
import { avatarSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const member = await handleMutation(request);
    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > 750_000) throw new ClientError("Choose a profile picture smaller than 500 KB.", 413);
    const { dataUrl } = await readJson(request, avatarSchema);
    let image: ReturnType<typeof parseAvatarDataUrl>;
    try {
      image = parseAvatarDataUrl(dataUrl);
    } catch (error) {
      throw new ClientError(error instanceof Error ? error.message : "Choose a valid profile picture.", 400);
    }
    const avatarUpdatedAt = new Date().toISOString();
    const [updated] = await db.update(members).set({ avatarData: image.dataUrl, avatarUpdatedAt })
      .where(eq(members.id, member.id)).returning({ id: members.id, avatarUpdatedAt: members.avatarUpdatedAt });
    if (!updated) throw new ClientError("Your member profile could not be found.", 404);
    return NextResponse.json({ avatarUrl: memberAvatarUrl(updated) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const member = await handleMutation(request);
    await db.update(members).set({ avatarData: null, avatarUpdatedAt: null }).where(eq(members.id, member.id));
    return NextResponse.json({ ok: true, avatarUrl: null });
  } catch (error) {
    return errorResponse(error);
  }
}
