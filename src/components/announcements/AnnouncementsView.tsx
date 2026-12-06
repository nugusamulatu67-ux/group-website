"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Megaphone, Pencil, Pin, Plus, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { AnnouncementForm, type AnnouncementItem } from "./AnnouncementForm";
import { memberAvatarUrl } from "@/lib/avatars";
import { relativeDate } from "@/lib/format";
import { canWriteWorkspace } from "@/lib/permissions";
import type { MemberSummary, SubjectSummary } from "@/lib/types";

export function AnnouncementsView({ items, subjects, member, startOpen }: { items: AnnouncementItem[]; subjects: SubjectSummary[]; member: MemberSummary; startOpen: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(startOpen);
  const [editing, setEditing] = useState<AnnouncementItem | null>(null);
  const canWrite = canWriteWorkspace(member);
  const restricted = !canWrite;

  // Deep links such as /announcements?new=1 open the form even after client-side navigation.
  useEffect(() => {
    if (startOpen) setOpen(true);
  }, [startOpen]);

  async function remove(item: AnnouncementItem) {
    if (!window.confirm("Remove this announcement?")) return;
    const response = await fetch(`/api/announcements/${item.id}`, { method: "DELETE" });
    if (!response.ok) window.alert((await response.json()).error || "Unable to remove announcement.");
    router.refresh();
  }

  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">Group noticeboard</span>
          <h2 className="page-title">Stay in the loop.</h2>
          <p className="page-subtitle">{restricted ? "Updates from the subjects your admin has shared with you." : "Important updates, reminders and deadlines — without digging through endless chat messages."}</p>
        </div>
        <div className="page-actions">{restricted ? <span className="badge badge-orange">Read-only access</span> : <button className="btn btn-primary" onClick={() => { setEditing(null); setOpen(true); }}><Plus />New announcement</button>}</div>
      </div>
      {items.length ? <div className="announcement-list">{items.map((item) => {
        const canEdit = canWrite && (item.authorId === member.id || member.role === "admin");
        return <article className={`card announcement-card ${item.pinned ? "pinned" : ""}`} key={item.id}>
          <div className="announcement-card-head">{item.pinned && <span className="badge badge-orange"><Pin />Pinned</span>}<span className={`badge ${item.category === "deadline" ? "badge-rose" : item.category === "reminder" ? "badge-blue" : ""}`}>{item.category === "deadline" ? <CalendarClock /> : <Megaphone />}{item.category === "general" ? "Group update" : item.category}</span>{item.subjectName && <span className="badge badge-green">{item.subjectName}</span>}</div>
          <h2>{item.title}</h2>
          <p className="announcement-body">{item.body}</p>
          <div className="announcement-card-foot"><Avatar name={item.authorName ?? "Former member"} src={item.authorId && item.authorAvatarUpdatedAt ? memberAvatarUrl({ id: item.authorId, avatarUpdatedAt: item.authorAvatarUpdatedAt }) : null} size="sm" /><div><strong>{item.authorName ?? "Former member"}</strong><span>{relativeDate(item.createdAt)}</span></div>{canEdit && <div className="announcement-card-actions"><button className="icon-button" onClick={() => { setEditing(item); setOpen(true); }} aria-label="Edit announcement"><Pencil /></button><button className="icon-button danger-icon" onClick={() => remove(item)} aria-label="Remove announcement"><Trash2 /></button></div>}</div>
        </article>;
      })}</div> : <EmptyState icon={<Megaphone />} title="No announcements yet" description="Share an update, deadline or reminder with your group. Pinned announcements stay at the top." action={canWrite ? <button className="btn btn-primary" onClick={() => { setEditing(null); setOpen(true); }}><Plus />Post an announcement</button> : undefined} />}
      {canWrite && <AnnouncementForm key={editing?.id ?? "new"} open={open} onClose={() => setOpen(false)} subjects={subjects} announcement={editing} isAdmin={member.role === "admin"} />}
    </>
  );
}
