import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import { apiMember, errorResponse } from "@/lib/api";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    await apiMember();
    const { id } = await context.params;
    const [member] = await db.select({ avatarData: members.avatarData, avatarUpdatedAt: members.avatarUpdatedAt })
      .from(members).where(eq(members.id, id)).limit(1);
    const match = member?.avatarData?.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
    if (!member?.avatarUpdatedAt || !match) return NextResponse.json({ error: "Profile picture not found." }, { status: 404 });
    const bytes = Buffer.from(match[2], "base64");
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": match[1],
        "Content-Length": String(bytes.length),
        "Cache-Control": "private, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
