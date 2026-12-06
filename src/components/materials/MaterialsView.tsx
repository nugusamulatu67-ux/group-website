"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, BookOpen, FileText, LoaderCircle, Plus, StickyNote, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/ui/motion";
import { YouTubeEmbed } from "@/components/ui/YouTubeEmbed";
import { MaterialForm } from "./MaterialForm";
import { memberAvatarUrl } from "@/lib/avatars";
import { relativeDate } from "@/lib/format";
import { youtubeId } from "@/lib/youtube";
import { canWriteWorkspace } from "@/lib/permissions";
import type { MemberSummary, SubjectSummary } from "@/lib/types";

export type MaterialItem = {
  id: string;
  title: string;
  description: string | null;
  url: string | null;
  subjectId: string | null;
  subjectName: string | null;
  subjectCode: string | null;
  authorName: string | null;
  authorId: string | null;
  authorAvatarUpdatedAt: string | null;
  createdAt: string;
};

export function MaterialsView({ items, subjects, member, initialSubjectId, startOpen }: { items: MaterialItem[]; subjects: SubjectSummary[]; member: MemberSummary; initialSubjectId?: string; startOpen: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(startOpen);
  const [subjectId, setSubjectId] = useState(initialSubjectId ?? "");
  const [deleting, setDeleting] = useState<string | null>(null);
  const visible = useMemo(() => subjectId ? items.filter((item) => item.subjectId === subjectId) : items, [items, subjectId]);
  const canWrite = canWriteWorkspace(member);
  const restricted = !canWrite;

  // Deep links such as /materials?new=1 open the form even after client-side navigation.
  useEffect(() => {
    if (startOpen) setOpen(true);
  }, [startOpen]);

  async function remove(id: string) {
    if (!window.confirm("Remove this material from the group?")) return;
    setDeleting(id);
    const response = await fetch(`/api/materials/${id}`, { method: "DELETE" });
    if (!response.ok) window.alert((await response.json()).error || "Unable to remove material.");
    setDeleting(null);
    router.refresh();
  }

  return (
    <>
      <Reveal>
        <div className="page-intro">
          <div>
            <span className="eyebrow">Shared knowledge</span>
            <h2 className="page-title">Everything you need to study.</h2>
            <p className="page-subtitle">Lecture notes, explainers and reference links — organised by subject and always up to date.</p>
          </div>
          <div className="page-actions">{restricted ? <span className="badge badge-orange">Read-only access</span> : <button className="btn btn-primary" onClick={() => setOpen(true)}><Plus />Add material</button>}</div>
        </div>
      </Reveal>
      <div className="filter-bar">
        <span className="muted" style={{ fontSize: 10, fontWeight: 700, marginRight: 4 }}>FILTER BY SUBJECT</span>
        <button className={`filter-chip ${!subjectId ? "active" : ""}`} onClick={() => setSubjectId("")}>All materials <span>{items.length}</span></button>
        {subjects.map((subject) => <button key={subject.id} className={`filter-chip ${subjectId === subject.id ? "active" : ""}`} onClick={() => setSubjectId(subject.id)}>{subject.code}<span>{items.filter((item) => item.subjectId === subject.id).length}</span></button>)}
      </div>
      {visible.length ? <div className="materials-grid">{visible.map((material) => {
        const videoId = youtubeId(material.url);
        return <article className="card material-card" key={material.id}>
          <div className="material-card-top"><span className={`file-icon ${material.url ? "" : "note"}`}>{material.url ? <FileText /> : <StickyNote />}</span>{material.subjectCode ? <span className="badge">{material.subjectCode}</span> : <span className="badge">General</span>}</div>
          <h3>{material.title}</h3>
          <p>{material.description || (material.url ? "A useful resource shared with the group." : "A study note shared with the group.")}</p>
          {videoId && <YouTubeEmbed id={videoId} title={material.title} />}
          <div className="material-card-footer"><Avatar name={material.authorName ?? "Former member"} src={material.authorId && material.authorAvatarUpdatedAt ? memberAvatarUrl({ id: material.authorId, avatarUpdatedAt: material.authorAvatarUpdatedAt }) : null} size="sm" /><div className="material-author"><strong>{material.authorName ?? "Former member"}</strong><span>{relativeDate(material.createdAt)}</span></div>{material.url && <a href={material.url} target="_blank" rel="noreferrer" className="icon-button" aria-label={`Open ${material.title}`}><ArrowUpRight /></a>}{(material.authorId === member.id || member.role === "admin") && canWrite && <button className="icon-button danger-icon" disabled={deleting === material.id} onClick={() => remove(material.id)} aria-label={`Remove ${material.title}`}>{deleting === material.id ? <LoaderCircle className="spin" /> : <Trash2 />}</button>}</div>
        </article>;
      })}</div> : <EmptyState icon={<BookOpen />} title={items.length ? "Nothing in this subject yet" : "Build your shared library"} description={items.length ? "Try another subject filter, or share the first resource here." : "Share lecture notes, useful articles, tutorials and reference links. Your whole group can benefit."} action={canWrite ? <button className="btn btn-primary" onClick={() => setOpen(true)}><Plus />Share a material</button> : undefined} />}
      {canWrite && <MaterialForm key={initialSubjectId ?? "general"} open={open} onClose={() => setOpen(false)} subjects={subjects} defaultSubjectId={subjectId || initialSubjectId} />}
    </>
  );
}
