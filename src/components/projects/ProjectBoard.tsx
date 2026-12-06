"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, FolderKanban, Plus } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { ProjectForm } from "./ProjectForm";
import { formatDate, projectStatuses, type ProjectStatus } from "@/lib/format";
import { canWriteWorkspace } from "@/lib/permissions";
import type { MemberSummary, ProjectSummary, SubjectSummary } from "@/lib/types";

export function ProjectBoard({ projects, subjects, members, currentMember, startOpen, defaultSubjectId }: {
  projects: ProjectSummary[];
  subjects: SubjectSummary[];
  members: MemberSummary[];
  currentMember: MemberSummary;
  startOpen: boolean;
  defaultSubjectId?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(startOpen);
  const [editing, setEditing] = useState<ProjectSummary | null>(null);
  const [status, setStatus] = useState<ProjectStatus>("planning");
  const [subjectId, setSubjectId] = useState(defaultSubjectId ?? "");
  const visible = useMemo(() => subjectId ? projects.filter((project) => project.subjectId === subjectId) : projects, [projects, subjectId]);
  const canWrite = canWriteWorkspace(currentMember);
  const restricted = !canWrite;

  // Deep links such as /projects?new=1 open the form even after client-side navigation.
  useEffect(() => {
    if (startOpen) setOpen(true);
  }, [startOpen]);

  function create(nextStatus: ProjectStatus) {
    setEditing(null);
    setStatus(nextStatus);
    setOpen(true);
  }

  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">From plan to done</span>
          <h2 className="page-title">Projects that keep moving.</h2>
          <p className="page-subtitle">{restricted ? "Projects from the subjects your admin has shared with you. This view is read-only." : "Give every assignment a clear owner, a realistic deadline and a visible path to completion."}</p>
        </div>
        <div className="page-actions">{restricted ? <span className="badge badge-orange">Read-only access</span> : <button className="btn btn-primary" onClick={() => create("planning")}><Plus />New project</button>}</div>
      </div>
      <div className="filter-bar"><span className="muted" style={{ fontSize: 10, fontWeight: 700 }}>SUBJECT</span><select className="form-input" style={{ width: "auto", minWidth: 210, padding: "8px 12px" }} value={subjectId} onChange={(event) => setSubjectId(event.target.value)}><option value="">All projects</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} — {subject.name}</option>)}</select><span className="filter-spacer" /><span className="muted" style={{ fontSize: 10 }}>{visible.length} {visible.length === 1 ? "project" : "projects"}</span></div>
      <div className="board">
        {projectStatuses.map((column) => {
          const columnProjects = visible.filter((project) => project.status === column.value);
          return <section className="board-column" key={column.value}>
            <div className="board-column-head"><span className={`status-dot ${column.value}`} /><h3>{column.label}</h3><span>{columnProjects.length}</span></div>
            <div className="board-cards">
              {columnProjects.map((project) => {
                const overdue = project.dueDate && project.dueDate < new Date().toISOString().slice(0, 10) && project.status !== "completed";
                return <article className="project-card" key={project.id}>
                  <div className="project-card-code">{project.subjectCode ?? "General project"}</div>
                  <h3><Link href={`/projects/${project.id}`}>{project.title}</Link></h3>
                  <p>{project.description}</p>
                  <div className="progress-track"><span style={{ width: `${project.progress}%` }} /></div><div className="progress-label"><span>Progress</span><strong>{project.progress}%</strong></div>
                  <div className="project-card-footer"><div className="avatar-stack">{project.members.slice(0, 3).map((member) => <Avatar key={member.id} name={member.fullName} src={member.avatarUrl} size="sm" />)}{project.members.length > 3 && <Avatar name={`+${project.members.length - 3}`} size="sm" className="avatar-stack-more" />}</div><span className={`project-due ${overdue ? "overdue" : ""}`}><CalendarDays />{formatDate(project.dueDate)}</span></div>
                </article>;
              })}
              {!columnProjects.length && <div style={{ color: "#8b968e", fontSize: 10, textAlign: "center", padding: "25px 8px" }}>No projects here yet</div>}
              {canWrite && <button className="board-add" onClick={() => create(column.value)}><Plus />Add project</button>}
            </div>
          </section>;
        })}
      </div>
      {canWrite && <ProjectForm key={`${editing?.id ?? "new"}-${status}-${subjectId}`} open={open} onClose={() => setOpen(false)} subjects={subjects} members={members} currentMember={currentMember} project={editing} defaultSubjectId={subjectId} defaultStatus={status} />}
    </>
  );
}
