"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GitFork, Pencil, Plus, Send, ShieldCheck, Trash2, Users } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { MemberForm } from "./MemberForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatRegistration } from "@/lib/format";
import type { MemberAdminSummary, MemberSummary, SubjectSummary } from "@/lib/types";

export function TeamView({ members, currentMember, isAdmin, subjects }: { members: MemberAdminSummary[]; currentMember: MemberSummary; isAdmin: boolean; subjects: SubjectSummary[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MemberAdminSummary | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function remove(member: MemberSummary) {
    if (!window.confirm(`Remove ${member.fullName} from the group? Their past materials and announcements will remain attributed to a former member.`)) return;
    setDeleting(member.id);
    const response = await fetch(`/api/members/${member.id}`, { method: "DELETE" });
    if (!response.ok) window.alert((await response.json()).error || "Unable to remove member.");
    setDeleting(null);
    router.refresh();
  }

  return (
    <>
      <div className="team-summary"><Avatar name="Our team" size="lg" /><div><h2>{members.length} people, one study crew.</h2><p>Constant teammates, with room to grow for bigger assignments.</p></div><div className="avatar-stack">{members.slice(0, 6).map((member) => <Avatar key={member.id} name={member.fullName} src={member.avatarUrl} size="md" />)}</div></div>
      {isAdmin && <div className="subject-management-actions"><button className="btn btn-primary" onClick={() => { setEditing(null); setOpen(true); }}><Plus />Add member</button></div>}
      {members.length ? <div className="team-grid">{members.map((member) => <article className="card member-card" key={member.id}>
        {isAdmin && <div className="member-card-actions"><button className="icon-button" onClick={() => { setEditing(member); setOpen(true); }} aria-label={`Edit ${member.fullName}`}><Pencil /></button><button className="icon-button danger-icon" disabled={deleting === member.id || member.id === currentMember.id} onClick={() => remove(member)} aria-label={`Remove ${member.fullName}`} title={member.id === currentMember.id ? "You cannot remove yourself" : "Remove member"}><Trash2 /></button></div>}
        <Avatar name={member.fullName} src={member.avatarUrl} size="lg" />
        <h3>{member.fullName}</h3><div className="member-registration">{formatRegistration(member.registrationNumber)}</div>
        {member.role === "admin" ? <span className="badge badge-admin"><ShieldCheck />Group admin</span> : member.accessLevel === "restricted" ? <span className="badge badge-orange">Restricted access</span> : <span className="badge">Full access</span>}
        <div className="social-links"><a className={`social-link ${member.github ? "" : "disabled"}`} href={member.github ?? undefined} target="_blank" rel="noreferrer" aria-label={`${member.fullName} on GitHub`}><GitFork /></a><a className={`social-link ${member.telegram ? "" : "disabled"}`} href={member.telegram ?? undefined} target="_blank" rel="noreferrer" aria-label={`${member.fullName} on Telegram`}><Send /></a></div>
      </article>)}</div> : <EmptyState icon={<Users />} title="No team members" description="Add your first team member to get started." />}
      <MemberForm key={editing?.id ?? "new"} open={open} onClose={() => setOpen(false)} member={editing} currentMember={currentMember} subjects={subjects} />
    </>
  );
}
