import type { Metadata } from "next";
import { CalendarDays, GitFork, KeyRound, Send, ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { PasswordForm, SocialForm } from "@/components/ProfileForms";
import { requireMember } from "@/lib/auth";
import { formatDate, formatRegistration } from "@/lib/format";
import type { MemberSummary } from "@/lib/types";

export const metadata: Metadata = { title: "My profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const member = await requireMember();
  const params = await searchParams;
  const summary: MemberSummary = { id: member.id, fullName: member.fullName, registrationNumber: member.registrationNumber, role: member.role, accessLevel: member.accessLevel, github: member.github, telegram: member.telegram, mustChangePassword: member.mustChangePassword };
  return (
    <>
      <div className="page-intro"><div><span className="eyebrow">Your corner of the workspace</span><h2 className="page-title">Profile & security.</h2><p className="page-subtitle">Keep your account secure and your contact details easy to find.</p></div></div>
      {member.mustChangePassword && <div className="notice warning"><KeyRound /><div><strong>{params.welcome ? "Welcome to Campus Collective" : "One last security step"}</strong>You are signed in with a temporary password. Set your own password before using the workspace.</div></div>}
      <div className="profile-grid">
        <aside className="card profile-card"><Avatar name={member.fullName} size="xl" /><h2>{member.fullName}</h2><div className="member-registration">{formatRegistration(member.registrationNumber)}</div>{member.role === "admin" ? <span className="badge badge-admin"><ShieldCheck />Group admin</span> : member.accessLevel === "restricted" ? <span className="badge badge-orange">Restricted access</span> : <span className="badge">Team member</span>}<div className="profile-meta"><div className="profile-meta-row"><CalendarDays />Member since {formatDate(member.createdAt.slice(0, 10), { month: "long", year: "numeric" })}</div><div className="profile-meta-row"><GitFork />{member.github ? <a href={member.github} target="_blank" rel="noreferrer">GitHub profile</a> : "GitHub not added"}</div><div className="profile-meta-row"><Send />{member.telegram ? <a href={member.telegram} target="_blank" rel="noreferrer">Telegram profile</a> : "Telegram not added"}</div>{member.role !== "admin" && <div className="field-hint">Social profiles are managed by your group admin.</div>}</div></aside>
        <div className="profile-forms"><PasswordForm mustChange={member.mustChangePassword} />{member.role === "admin" && <SocialForm member={summary} />}</div>
      </div>
    </>
  );
}
