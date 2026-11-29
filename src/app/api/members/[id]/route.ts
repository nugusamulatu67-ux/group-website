import { randomUUID } from "node:crypto";
import { and, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { memberAllowedSubjects, members } from "@/db/schema";
import { ClientError, errorResponse, handleMutation, readJson } from "@/lib/api";
import { validateAllowedSubjectIds } from "@/lib/access";
import { normalizeRegistration } from "@/lib/format";
import { hashPassword } from "@/lib/password";
import { memberSchema, socialUrl } from "@/lib/validation";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  try {
    const admin = await handleMutation(request, true);
    const { id } = await context.params;
    const data = await readJson(request, memberSchema);
    const [existing] = await db.select().from(members).where(eq(members.id, id)).limit(1);
    if (!existing) return NextResponse.json({ error: "Member not found." }, { status: 404 });
    if (existing.role === "admin" && data.role === "member") {
      const others = await db.select({ id: members.id }).from(members).where(and(eq(members.role, "admin"), ne(members.id, id)));
      if (!others.length) throw new ClientError("Keep at least one admin on the team.");
    }
    if (id === admin.id && data.role === "member") throw new ClientError("You cannot remove your own admin access.");
    const registrationNumber = normalizeRegistration(data.registrationNumber);
    const role = data.role ?? existing.role;
    const accessLevel = role === "admin" ? "full" : data.accessLevel ?? existing.accessLevel;
    const allowedSubjectIds = accessLevel === "restricted"
      ? data.allowedSubjectIds
        ? await validateAllowedSubjectIds(data.allowedSubjectIds)
        : (await db.select({ subjectId: memberAllowedSubjects.subjectId }).from(memberAllowedSubjects).where(eq(memberAllowedSubjects.memberId, id))).map((grant) => grant.subjectId)
      : [];
    await db.transaction(async (tx) => {
      await tx.update(members).set({
        fullName: data.fullName,
        registrationNumber,
        role,
        accessLevel,
        github: socialUrl(data.github ?? "", "github"),
        telegram: socialUrl(data.telegram ?? "", "telegram"),
        ...(data.password ? { passwordHash: hashPassword(data.password), mustChangePassword: true } : {}),
      }).where(eq(members.id, id));
      await tx.delete(memberAllowedSubjects).where(eq(memberAllowedSubjects.memberId, id));
      if (allowedSubjectIds.length) {
        await tx.insert(memberAllowedSubjects).values(allowedSubjectIds.map((subjectId) => ({ memberId: id, subjectId })));
      }
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) {
      return NextResponse.json({ error: "A member with that registration number already exists." }, { status: 409 });
    }
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, context: Context) {
  try {
    const admin = await handleMutation(request, true);
    const { id } = await context.params;
    if (id === admin.id) throw new ClientError("You cannot remove your own account.");
    const [existing] = await db.select().from(members).where(eq(members.id, id)).limit(1);
    if (!existing) return NextResponse.json({ error: "Member not found." }, { status: 404 });
    if (existing.role === "admin") {
      const others = await db.select({ id: members.id }).from(members).where(and(eq(members.role, "admin"), ne(members.id, id)));
      if (!others.length) throw new ClientError("Keep at least one admin on the team.");
    }
    await db.delete(members).where(eq(members.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
