import type { Metadata } from "next";
import Link from "next/link";
import { use } from "react";
import { BookOpen, CalendarRange } from "lucide-react";
import { SubjectManager } from "@/components/subjects/SubjectManager";
import { requireMember } from "@/lib/auth";
import { getSubjectActivityCounts, getVisibleSubjects } from "@/lib/access";
import { isRestrictedMember } from "@/lib/permissions";
import { yearLabel } from "@/lib/format";

export const metadata: Metadata = { title: "Subjects" };
export const dynamic = "force-dynamic";

export default async function SubjectsPage({ searchParams }: { searchParams: Promise<{ year?: string; semester?: string }> }) {
  const member = await requireMember();
  const params = await searchParams;
  const year = Math.min(5, Math.max(1, Number(params.year) || 3));
  const semester = Number(params.semester) === 2 ? 2 : 1;
  const allSubjects = await getVisibleSubjects(member);
  const restricted = isRestrictedMember(member);
  const visible = allSubjects.filter((subject) => subject.year === year && subject.semester === semester);
  const activityCounts = await getSubjectActivityCounts(allSubjects.map((subject) => subject.id));
  return (
    <>
      <div className="page-intro"><div><span className="eyebrow">Academic roadmap</span><h2 className="page-title">Subjects, semester by semester.</h2><p className="page-subtitle">{restricted ? "Only the subjects your admin has shared with you are shown here." : "A clear view of your coursework from first year through fifth year. Every subject has its own space for resources and projects."}</p></div><div className="page-actions">{member.role === "admin" && <span className="badge badge-admin">Admin can manage subjects</span>}</div></div>
      <div className="academic-switcher">
        <nav className="card year-list" aria-label="Academic years">
          {[1, 2, 3, 4, 5].map((value) => <Link key={value} href={`/subjects?year=${value}&semester=${semester}`} className={`year-option ${year === value ? "active" : ""}`}><span className="year-number">{value}</span>{yearLabel(value)}<span className="year-count">{allSubjects.filter((subject) => subject.year === value).length}</span></Link>)}
        </nav>
        <section>
          <SubjectManager subjects={visible} year={year} semester={semester} isAdmin={member.role === "admin"} activityCounts={Object.fromEntries(activityCounts)} />
        </section>
      </div>
      <div className="notice" style={{ marginTop: 26 }}><CalendarRange /><div><strong>Five years. Two semesters each.</strong>Admins can add subjects to any semester; members can open a subject to see its materials and projects.</div></div>
    </>
  );
}
