"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { ProjectForm } from "./ProjectForm";
import type { MemberSummary, ProjectSummary, SubjectSummary } from "@/lib/types";

export function ProjectDetailActions({ project, subjects, members, currentMember, canManage }: {
  project: ProjectSummary;
  subjects: SubjectSummary[];
  members: MemberSummary[];
  currentMember: MemberSummary;
  canManage: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function remove() {
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return;
    setDeleting(true);
    const response = await fetch(`/api/projects/${project.id}`, { method: "DELETE" });
    if (!response.ok) { window.alert((await response.json()).error || "Unable to delete project."); setDeleting(false); return; }
    router.push("/projects");
    router.refresh();
  }

  return <div className="project-detail-actions">{canManage ? <><button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}><Pencil />Edit project</button><button className="btn btn-secondary btn-sm" onClick={remove} disabled={deleting}><Trash2 />{deleting ? "Deleting..." : "Delete"}</button></> : null}<ProjectForm open={editing} onClose={() => setEditing(false)} project={project} subjects={subjects} members={members} currentMember={currentMember} /></div>;
}
