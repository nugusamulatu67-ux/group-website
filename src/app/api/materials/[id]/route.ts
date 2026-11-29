import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { materials } from "@/db/schema";
import { ClientError, errorResponse, handleMutation } from "@/lib/api";
import { assertCanWriteWorkspace } from "@/lib/access";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, context: Context) {
  try {
    const member = await handleMutation(request);
    assertCanWriteWorkspace(member);
    const { id } = await context.params;
    const [material] = await db.select().from(materials).where(eq(materials.id, id)).limit(1);
    if (!material) return NextResponse.json({ error: "Material not found." }, { status: 404 });
    if (material.authorId !== member.id && member.role !== "admin") throw new ClientError("Only the author or an admin can remove this material.", 403);
    await db.delete(materials).where(eq(materials.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
