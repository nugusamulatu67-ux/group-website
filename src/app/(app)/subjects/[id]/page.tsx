import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, count, desc, eq } from "drizzle-orm";
import { ArrowLeft, ArrowRight, BookOpen, FileText, FolderKanban, Plus } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { SubjectIcon } from "@/components/subjects/SubjectCard";
import { db } from "@/db";
import { materials, projects, subjects } from "@/db/schema";
import { requireMember } from "@/lib/auth";
import { visibleSubjectCondition } from "@/lib/access";
import { isRestrictedMember } from "@/lib/permissions";
import { formatDate, yearLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const member = await requireMember();
  const { id } = await params;
  const [subject] = await db.select({ name: subjects.name }).from(subjects).where(and(eq(subjects.id, id), visibleSubjectCondition(member, subjects.id))).limit(1);
  return { title: subject?.name ?? "Subject" };
}

export default async function SubjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const restricted = isRestrictedMember(member);
  const { id } = await params;
  const [subject] = await db.select().from(subjects).where(and(eq(subjects.id, id), visibleSubjectCondition(member, subjects.id))).limit(1);
  if (!subject) notFound();
  const [subjectProjects, subjectMaterials, [projectCount], [materialCount]] = await Promise.all([
    db.select().from(projects).where(eq(projects.subjectId, id)).orderBy(desc(projects.updatedAt)),
    db.select({ id: materials.id, title: materials.title, description: materials.description, url: materials.url, createdAt: materials.createdAt }).from(materials).where(eq(materials.subjectId, id)).orderBy(desc(materials.createdAt)),
    db.select({ value: count() }).from(projects).where(eq(projects.subjectId, id)),
    db.select({ value: count() }).from(materials).where(eq(materials.subjectId, id)),
  ]);
  return (
    <>
      <Link href="/subjects" className="text-link" style={{ marginBottom: 21 }}><ArrowLeft />Back to subjects</Link>
      <section className="card" style={{ padding: 31, marginBottom: 29, display: "flex", alignItems: "center", gap: 23 }}>
        <SubjectIcon color={subject.color} code={subject.code} />
        <div style={{ flex: 1 }}><span className="eyebrow">{subject.code} · {yearLabel(subject.year)}</span><h2 className="page-title" style={{ marginBottom: 6 }}>{subject.name}</h2><p className="page-subtitle">{subject.description ?? `Semester ${subject.semester} subject workspace.`}</p></div>
        <div style={{ display: "flex", gap: 20, textAlign: "center" }}><div><strong style={{ fontSize: 24, fontFamily: "Manrope Variable" }}>{projectCount.value}</strong><div className="muted" style={{ fontSize: 9 }}>Projects</div></div><div><strong style={{ fontSize: 24, fontFamily: "Manrope Variable" }}>{materialCount.value}</strong><div className="muted" style={{ fontSize: 9 }}>Resources</div></div></div>
      </section>
      <div className="dashboard-grid">
        <section>
          <div className="section-heading"><div><h2>Subject projects</h2><p>Assignments and work in progress</p></div>{!restricted && <Link href={`/projects?new=1&subjectId=${subject.id}`} className="btn btn-primary btn-sm"><Plus />New project</Link>}</div>
          {subjectProjects.length ? <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>{subjectProjects.map((project) => <Link href={`/projects/${project.id}`} className="card project-card" key={project.id}><div className="project-card-code">{subject.code}</div><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 15 }}><h3 style={{ margin: 0, flex: 1 }}>{project.title}</h3><span className={`badge badge-${project.status === "completed" ? "green" : project.status === "review" ? "purple" : project.status === "in_progress" ? "orange" : ""}`}>{project.status.replace("_", " ")}</span></div><div className="project-card-footer"><span className="project-due"><FolderKanban />{project.progress}% complete</span><span className="project-due">{formatDate(project.dueDate)}</span></div></Link>)}</div> : <EmptyState icon={<FolderKanban />} title="No projects yet" description="Create the first project for this subject and give your group a clear plan." action={restricted ? undefined : <Link href={`/projects?new=1&subjectId=${subject.id}`} className="btn btn-primary"><Plus />Create project</Link>} />}
        </section>
        <section>
          <div className="section-heading"><div><h2>Study materials</h2><p>Notes, references and useful links</p></div><Link href={`/materials?subjectId=${subject.id}&new=1`} className="text-link">View all <ArrowRight /></Link></div>
          {subjectMaterials.length ? <div className="card search-results">{subjectMaterials.slice(0, 6).map((material) => <Link key={material.id} href={material.url ?? "/materials"} target={material.url ? "_blank" : undefined} rel={material.url ? "noreferrer" : undefined} className="search-result"><span className="search-result-icon"><FileText /></span><span className="search-result-info"><strong>{material.title}</strong><span>{material.description ?? "Shared study resource"}</span></span><ArrowRight /></Link>)}</div> : <EmptyState icon={<BookOpen />} title="No materials shared" description="Add notes or a useful link for everyone studying this subject." action={restricted ? undefined : <Link href={`/materials?subjectId=${subject.id}&new=1`} className="btn btn-secondary"><Plus />Add material</Link>} />}
        </section>
      </div>
    </>
  );
}
