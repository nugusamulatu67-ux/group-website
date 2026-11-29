import { NextResponse } from "next/server";
import { authenticate, createSession } from "@/lib/auth";
import { assertSameOrigin, errorResponse, readJson } from "@/lib/api";
import { loginSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const data = await readJson(request, loginSchema);
    const member = await authenticate(data.identifier, data.password);
    if (!member) return NextResponse.json({ error: "That registration number or password is incorrect." }, { status: 401 });
    await createSession(member.id);
    return NextResponse.json({ mustChangePassword: member.mustChangePassword });
  } catch (error) {
    return errorResponse(error);
  }
}
