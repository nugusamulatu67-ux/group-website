import { randomUUID } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import { ClientError, errorResponse, handleMutation, readJson } from "@/lib/api";
import { normalizeRegistration } from "@/lib/format";
import { hashPassword } from "@/lib/password";
import { memberSchema, socialUrl } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  try {
    const rows = await db.select({
      id: members.id,
      fullName: members.fullName,
      registrationNumber: members.registrationNumber,
      role: members.role,
      github: members.github,
      telegram: members.telegram,
      mustChangePassword: members.mustChangePassword,
    }).from(members).orderBy(desc(members.role), members.fullName);
    return NextResponse.json(rows);
  } catch (error) {
    return errorResponse(error, 500);
  }
}

export async function POST(request: Request) {
  try {
    await handleMutation(request, true);
    const data = await readJson(request, memberSchema);
    if (!data.password) throw new ClientError("Set a temporary password for the new member.");
    const registrationNumber = normalizeRegistration(data.registrationNumber);
    const [created] = await db.insert(members).values({
      id: randomUUID(),
      fullName: data.fullName,
      registrationNumber,
      passwordHash: hashPassword(data.password),
      role: data.role ?? "member",
      github: socialUrl(data.github ?? "", "github"),
      telegram: socialUrl(data.telegram ?? "", "telegram"),
      mustChangePassword: true,
      createdAt: new Date().toISOString(),
    }).returning({ id: members.id, fullName: members.fullName });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) {
      return NextResponse.json({ error: "A member with that registration number already exists." }, { status: 409 });
    }
    return errorResponse(error, 500);
  }
}
