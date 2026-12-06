"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Avatar } from "@/components/ui/Avatar";
import { projectStatuses, type ProjectStatus } from "@/lib/format";
import type { MemberSummary, ProjectSummary, SubjectSummary } from "@/lib/types";

export function ProjectForm({ open, onClose, subjects, members, currentMember, project, defaultSubjectId, defaultStatus }: {
  open: boolean;
  onClose: () => void;
  subjects: SubjectSummary[];
  members: MemberSummary[];
  currentMember: MemberSummary;
  project?: ProjectSummary | null;
  defaultSubjectId?: string;
  defaultStatus?: ProjectStatus;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? defaultStatus ?? "planning");
  const [progress, setProgress] = useState(project?.progress ?? 0);
  const [leadId, setLeadId] = useState(project?.leadId ?? currentMember.id);
  const [selected, setSelected] = useState<string[]>(project?.members.map((member) => member.id) ?? [currentMember.id]);

  // Reset per session so reopened forms never show values from a previous save.
  useEffect(() => {
    if (!open) return;
    setStatus(project?.status ?? defaultStatus ?? "planning");
    setProgress(project?.progress ?? 0);
    setLeadId(project?.leadId ?? currentMember.id);
    setSelected(project?.members.map((member) => member.id) ?? [currentMember.id]);
    setError("");
    setLoading(false);
  }, [open]);

  function selectMember(id: string) {
    setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(project ? `/api/projects/${project.id}` : "/api/projects", {
        method: project ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
          title: form.get("title"), description: form.get("description"), subjectId: form.get("subjectId"), dueDate: form.get("dueDate"),
          status, progress: status === "completed" ? 100 : progress, leadId, memberIds: selected,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onClose();
      router.refresh();
      if (!project && data.id) router.push(`/projects/${data.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save project.");
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={project ? "Edit project" : "Start a new project"} description="Set the plan, assign your team and keep progress visible." large>
      <form onSubmit={submit}>
        {error && <div className="form-message error">{error}</div>}
        <div className="form-grid">
          <div className="field full"><label htmlFor="project-title">Project title</label><input id="project-title" name="title" defaultValue={project?.title} placeholder="What are you working on?" required /></div>
          <div className="field full"><label htmlFor="project-description">Project brief</label><textarea id="project-description" name="description" defaultValue={project?.description} placeholder="Describe the goal, requirements and expected outcome..." style={{ minHeight: 115 }} required /></div>
          <div className="field"><label htmlFor="project-subject">Subject</label><select id="project-subject" name="subjectId" defaultValue={project?.subjectId ?? defaultSubjectId ?? ""}><option value="">General project</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} — {subject.name}</option>)}</select></div>
          <div className="field"><label htmlFor="project-due">Deadline <span>(optional)</span></label><input id="project-due" name="dueDate" type="date" defaultValue={project?.dueDate ?? ""} /></div>
          <div className="field"><label htmlFor="project-status">Status</label><select id="project-status" value={status} onChange={(event) => { const value = event.target.value as ProjectStatus; setStatus(value); if (value === "completed") setProgress(100); }}>{projectStatuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div>
          <div className="field"><label htmlFor="project-progress">Progress <span>{progress}%</span></label><input id="project-progress" type="range" min="0" max="100" step="5" value={progress} disabled={status === "completed"} onChange={(event) => setProgress(Number(event.target.value))} style={{ accentColor: "var(--ink)", padding: 0 }} /></div>
          <div className="field full"><label htmlFor="project-lead">Project lead</label><select id="project-lead" value={leadId} onChange={(event) => { setLeadId(event.target.value); if (!selected.includes(event.target.value)) setSelected((current) => [...current, event.target.value]); }}>{members.map((member) => <option key={member.id} value={member.id}>{member.fullName} — {member.registrationNumber}</option>)}</select></div>
          <div className="field full"><label>Project team</label><div className="member-picker">{members.map((member) => <label key={member.id} className={`member-pick ${selected.includes(member.id) || leadId === member.id ? "selected" : ""}`}><input type="checkbox" checked={selected.includes(member.id) || leadId === member.id} disabled={leadId === member.id} onChange={() => selectMember(member.id)} /><Avatar name={member.fullName} src={member.avatarUrl} size="sm" /><span>{member.fullName.split(" ")[0]}</span></label>)}</div><span className="field-hint">The project lead is always included in the team.</span></div>
        </div>
        <div className="form-footer"><button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={loading}>{loading && <LoaderCircle className="spin" />}{project ? "Save changes" : "Create project"}</button></div>
      </form>
    </Modal>
  );
}
