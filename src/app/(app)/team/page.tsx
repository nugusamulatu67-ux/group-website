import type { Metadata } from "next";
import { TeamView } from "@/components/team/TeamView";
import { requireMember } from "@/lib/auth";
import { getAllMembers } from "@/lib/projects";
import type { MemberSummary } from "@/lib/types";

export const metadata: Metadata = { title: "Our team" };
export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const member = await requireMember();
  const members = await getAllMembers();
  const currentMember: MemberSummary = { id: member.id, fullName: member.fullName, registrationNumber: member.registrationNumber, role: member.role, github: member.github, telegram: member.telegram, mustChangePassword: member.mustChangePassword };
  return (
    <>
      <div className="page-intro"><div><span className="eyebrow">The people behind the work</span><h2 className="page-title">Better, together.</h2><p className="page-subtitle">Meet your study crew. Admins can add members for larger assignments and keep everyone&apos;s GitHub and Telegram details up to date.</p></div><div className="page-actions">{member.role === "admin" && <span className="badge badge-admin">Admin-managed profiles</span>}</div></div>
      <TeamView members={members} currentMember={currentMember} isAdmin={member.role === "admin"} />
    </>
  );
}
