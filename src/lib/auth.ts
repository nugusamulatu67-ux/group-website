import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { memberAllowedSubjects, members } from "@/db/schema";
import type { AccessContext } from "./types";
import { verifyPassword } from "./password";

const COOKIE_NAME = "campus_session";
const SESSION_DAYS = 7;

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters.");
  return secret;
}

function sign(value: string) {
  return createHmac("sha256", sessionSecret()).update(value).digest("base64url");
}

export type CurrentMember = typeof members.$inferSelect & AccessContext;

export async function createSession(memberId: string) {
  const expires = Date.now() + SESSION_DAYS * 86_400_000;
  const payload = Buffer.from(JSON.stringify({ memberId, expires })).toString("base64url");
  const token = `${payload}.${sign(payload)}`;
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function authenticate(identifier: string, password: string) {
  const registrationNumber = identifier.trim().toUpperCase().replace(/^RU\s*/, "").replace(/\s+/g, "");
  const [member] = await db.select().from(members).where(eq(members.registrationNumber, registrationNumber)).limit(1);
  if (!member || !verifyPassword(password, member.passwordHash)) return null;
  return member;
}

export async function getCurrentMember(): Promise<CurrentMember | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { memberId?: string; expires?: number };
    if (!data.memberId || !data.expires || data.expires < Date.now()) return null;
    const [member] = await db.select().from(members).where(eq(members.id, data.memberId)).limit(1);
    if (!member) return null;
    const grants = member.role !== "admin" && member.accessLevel === "restricted"
      ? await db.select({ subjectId: memberAllowedSubjects.subjectId }).from(memberAllowedSubjects).where(eq(memberAllowedSubjects.memberId, member.id))
      : [];
    return { ...member, allowedSubjectIds: grants.map((grant) => grant.subjectId) };
  } catch {
    return null;
  }
}

export async function requireMember() {
  const member = await getCurrentMember();
  if (!member) redirect("/login");
  return member;
}

export async function requireAdmin() {
  const member = await requireMember();
  if (member.role !== "admin") redirect("/dashboard");
  return member;
}
