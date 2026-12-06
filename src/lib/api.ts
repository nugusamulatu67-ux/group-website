import "server-only";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getCurrentMember } from "./auth";

export class ClientError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
    this.name = "ClientError";
  }
}

export function errorResponse(error: unknown, fallbackStatus = 500) {
  if (error instanceof ZodError) {
    return NextResponse.json({ error: error.issues[0]?.message ?? "Check the information you entered." }, { status: 400 });
  }
  if (error instanceof ClientError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error("API request failed", error);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: fallbackStatus });
}

export async function readJson<T>(request: Request, schema: { parse: (value: unknown) => T }) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    throw new ClientError("JSON requests are required.");
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ClientError("The request body is not valid JSON.");
  }
  return schema.parse(body);
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return;
  const forwardedHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");
  if (forwardedHost && origin !== `${protocol}://${forwardedHost}`) throw new ClientError("Cross-origin requests are not allowed.", 403);
}

export async function apiMember(adminOnly = false) {
  const member = await getCurrentMember();
  if (!member) throw new ClientError("Please sign in to continue.", 401);
  if (adminOnly && member.role !== "admin") throw new ClientError("Admin access is required.", 403);
  return member;
}

export async function handleMutation(request: Request, adminOnly = false) {
  assertSameOrigin(request);
  return apiMember(adminOnly);
}

export function saved(data: unknown = { ok: true }, status = 200) {
  revalidatePath("/", "layout");
  return NextResponse.json(data, { status });
}
