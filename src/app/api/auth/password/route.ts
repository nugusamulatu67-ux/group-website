import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import { assertSameOrigin, apiMember, errorResponse, readJson } from "@/lib/api";
import { verifyPassword, hashPassword } from "@/lib/password";
import { passwordSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const member = await apiMember();
    const data = await readJson(request, passwordSchema);
    if (!verifyPassword(data.currentPassword, member.passwordHash)) {
      return NextResponse.json({ error: "Your current password is incorrect." }, { status: 400 });
    }
    await db.update(members).set({ passwordHash: hashPassword(data.newPassword), mustChangePassword: false }).where(eq(members.id, member.id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
