"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { SubjectCard } from "./SubjectCard";
import { SubjectForm } from "./SubjectForm";
import { EmptyState } from "@/components/ui/EmptyState";
import type { SubjectSummary } from "@/lib/types";

export function SubjectManager({ subjects, year, semester, isAdmin, activityCounts = {} }: { subjects: SubjectSummary[]; year: number; semester: number; isAdmin: boolean; activityCounts?: Record<string, { materials: number; projects: number }> }) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SubjectSummary | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  function selectSemester(value: number) {
    router.push(`/subjects?year=${year}&semester=${value}`);
  }

  async function remove(subject: SubjectSummary) {
    if (!window.confirm(`Remove ${subject.name}? Subjects with materials, announcements or projects must be cleared first.`)) return;
    setDeleting(subject.id);
    const response = await fetch(`/api/subjects/${subject.id}`, { method: "DELETE" });
    if (!response.ok) {
      const data = await response.json();
      window.alert(data.error || "Unable to remove subject.");
    }
    setDeleting(null);
    router.refresh();
  }

  return (
    <>
      <div className="semester-tabs" role="tablist" aria-label="Semesters">
        {[1, 2].map((value) => <button key={value} role="tab" aria-selected={semester === value} className={`semester-tab ${semester === value ? "active" : ""}`} onClick={() => selectSemester(value)}>{value === 1 ? "First" : "Second"} semester<span>{subjects.filter((subject) => subject.semester === value).length}</span></button>)}
      </div>
      <div className="section-heading"><div><h2>{year === 3 && semester === 1 ? "Your current semester" : `${year}${year === 1 ? "st" : year === 2 ? "nd" : year === 3 ? "rd" : "th"} year · Semester ${semester}`}</h2><p>{subjects.length} {subjects.length === 1 ? "subject" : "subjects"} in this semester</p></div>{isAdmin && <button className="btn btn-primary" onClick={() => { setEditing(null); setFormOpen(true); }}><Plus />Add subject</button>}</div>
      {subjects.length ? <div className="subject-grid">{subjects.map((subject) => <SubjectCard key={subject.id} subject={subject} materialCount={activityCounts[subject.id]?.materials ?? 0} projectCount={activityCounts[subject.id]?.projects ?? 0} actions={isAdmin ? <>
        <button className="icon-button" aria-label={`Edit ${subject.name}`} onClick={() => { setEditing(subject); setFormOpen(true); }}><Pencil /></button>
        <button className="icon-button danger-icon" aria-label={`Remove ${subject.name}`} disabled={deleting === subject.id} onClick={() => remove(subject)}>{deleting === subject.id ? <LoaderCircle className="spin" /> : <Trash2 />}</button>
      </> : undefined} />)}</div> : <EmptyState icon={<BookOpen />} title="No subjects here yet" description={isAdmin ? "Add the first subject for this academic year and semester." : "Your admin has not added any subjects for this semester yet."} action={isAdmin ? <button className="btn btn-primary" onClick={() => { setEditing(null); setFormOpen(true); }}><Plus />Add a subject</button> : undefined} />}
      <SubjectForm key={`${editing?.id ?? "new"}-${year}-${semester}`} open={formOpen} onClose={() => setFormOpen(false)} subject={editing} year={year} semester={semester} />
    </>
  );
}
