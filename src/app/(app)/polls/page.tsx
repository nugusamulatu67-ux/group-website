import type { Metadata } from "next";
import { PollsView } from "@/components/polls/PollsView";
import { requireMember } from "@/lib/auth";
import { getVisibleSubjects } from "@/lib/access";
import { getPolls } from "@/lib/polls";
import { toMemberSummary } from "@/lib/member-summary";

export const metadata: Metadata = { title: "Polls" };
export const dynamic = "force-dynamic";

export default async function PollsPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const member = await requireMember();
  const params = await searchParams;
  const [subjects, polls] = await Promise.all([
    getVisibleSubjects(member),
    getPolls(member, member.id),
  ]);
  const canWrite = member.role === "admin" || member.accessLevel === "full";
  return <PollsView polls={polls} subjects={subjects} member={toMemberSummary(member)} startOpen={params.new === "1" && canWrite} />;
}