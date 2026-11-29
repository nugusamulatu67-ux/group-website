import { randomUUID } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { memberAllowedSubjects, members } from "@/db/schema";
import { ClientError, apiMember, errorResponse, handleMutation, readJson } from "@/lib/api";
import { validateAllowedSubjectIds } from "@/lib/access";
import { isRestrictedMember } from "@/lib/permissions";
import { normalizeRegistration } from "@/lib/format";
import { toMemberSummary } from "@/lib/member-summary";
import { hashPassword } from "@/lib/password";
import { memberSchema, socialUrl } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  try {
    const member = await apiMember();
    if (isRestrictedMember(member)) throw new ClientError("Restricted members cannot view the team directory.", 403);
    const rows = await db.select({
      id: members.id,
      fullName: members.fullName,
      registrationNumber: members.registrationNumber,
      role: members.role,
      accessLevel: members.accessLevel,
      github: members.github,
      telegram: members.telegram,
      avatarUpdatedAt: members.avatarUpdatedAt,
      mustChangePassword: members.mustChangePassword,
    }).from(members).orderBy(desc(members.role), members.fullName);
    const summaries = rows.map(toMemberSummary);
    if (member.role !== "admin") return NextResponse.json(summaries);
    const grants = await db.select().from(memberAllowedSubjects);
    return NextResponse.json(summaries.map((row) => ({
      ...row,
      allowedSubjectIds: grants.filter((grant) => grant.memberId === row.id).map((grant) => grant.subjectId),
    })));
  } catch (error) {
    return errorResponse(error, 500);
  }
}

export async function POST(request: Request) {
  try {
    await handleMutation(request, true);
    const data = await readJson(request, memberSchema);
    if (!data.password) throw new ClientError("Set a temporary password for the new member.");
    const password = data.password;
    const registrationNumber = normalizeRegistration(data.registrationNumber);
    const role = data.role ?? "member";
    const accessLevel = role === "admin" ? "full" : data.accessLevel ?? "full";
    const allowedSubjectIds = accessLevel === "restricted"
      ? await validateAllowedSubjectIds(data.allowedSubjectIds ?? [])
      : [];
    const created = await db.transaction(async (tx) => {
      const [row] = await tx.insert(members).values({
        id: randomUUID(),
        fullName: data.fullName,
        registrationNumber,
        passwordHash: hashPassword(password),
        role,
        accessLevel,
        github: socialUrl(data.github ?? "", "github"),
        telegram: socialUrl(data.telegram ?? "", "telegram"),
        mustChangePassword: true,
        createdAt: new Date().toISOString(),
      }).returning({ id: members.id, fullName: members.fullName });
      if (allowedSubjectIds.length) {
        await tx.insert(memberAllowedSubjects).values(allowedSubjectIds.map((subjectId) => ({ memberId: row.id, subjectId })));
      }
      return row;
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) {
      return NextResponse.json({ error: "A member with that registration number already exists." }, { status: 409 });
    }
    return errorResponse(error, 500);
  }
}
