import { eq } from "drizzle-orm";
import { db } from "@/db";
import { members } from "@/db/schema";
import { errorResponse, handleMutation, readJson, saved } from "@/lib/api";
import { dashboardWidgetsSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const member = await handleMutation(request);
    const data = await readJson(request, dashboardWidgetsSchema);
    await db.update(members)
      .set({ dashboardWidgets: JSON.stringify({ order: data.order, hidden: data.hidden }) })
      .where(eq(members.id, member.id));
    return saved();
  } catch (error) {
    return errorResponse(error);
  }
}