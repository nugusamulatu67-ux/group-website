import { NextResponse } from "next/server";
import { db } from "@/db";
import { memberDashboardPrefs } from "@/db/schema";
import { errorResponse, handleMutation, readJson, saved } from "@/lib/api";
import { dashboardWidgetsSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const member = await handleMutation(request);
    const data = await readJson(request, dashboardWidgetsSchema);
    const payload = JSON.stringify({ order: data.order, hidden: data.hidden });
    try {
      await db.insert(memberDashboardPrefs).values({ memberId: member.id, data: payload })
        .onConflictDoUpdate({ target: memberDashboardPrefs.memberId, set: { data: payload } });
    } catch {
      return NextResponse.json({ error: "Dashboard preferences are not available yet. Please try again later." }, { status: 503 });
    }
    return saved();
  } catch (error) {
    return errorResponse(error);
  }
}