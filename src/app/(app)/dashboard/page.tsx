import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, count, desc, eq, isNotNull, ne } from "drizzle-orm";
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, FolderKanban, Megaphone, Sparkles, Users } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { SubjectCard } from "@/components/subjects/SubjectCard";
import { db } from "@/db";
import { announcements, materials, members, projects, subjects } from "@/db/schema";
import { requireMember } from "@/lib/auth";
import { getSubjectActivityCounts, getVisibleSubjects, visibleSubjectCondition } from "@/lib/access";
import { memberAvatarUrl } from "@/lib/avatars";
import { relativeDate } from "@/lib/format";
import { isRestrictedMember } from "@/lib/permissions";

export const metadata: Metadata = { title: "Overview" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const member = await requireMember();
  const restricted = isRestrictedMember(member);
  const [[memberCount], [subjectCount], [materialCount], [projectCount]] = await Promise.all([
    restricted ? Promise.resolve([{ value: 0 }]) : db.select({ value: count() }).from(members),
    db.select({ value: count() }).from(subjects).where(restricted ? visibleSubjectCondition(member, subjects.id) : and(eq(subjects.year, 3), eq(subjects.semester, 1))),
    db.select({ value: count() }).from(materials).where(visibleSubjectCondition(member, materials.subjectId)),
    db.select({ value: count() }).from(projects).where(visibleSubjectCondition(member, projects.subjectId)),
  ]);
  const currentSubjects = restricted
    ? await getVisibleSubjects(member)
    : await db.select().from(subjects).where(and(eq(subjects.year, 3), eq(subjects.semester, 1))).orderBy(subjects.code);
  const activityCounts = await getSubjectActivityCounts(currentSubjects.map((subject) => subject.id));
  const [latestAnnouncement] = await db.select({
    id: announcements.id,
    title: announcements.title,
    body: announcements.body,
    category: announcements.category,
    createdAt: announcements.createdAt,
    authorId: announcements.authorId,
    authorName: members.fullName,
    authorAvatarUpdatedAt: members.avatarUpdatedAt,
  }).from(announcements).leftJoin(members, eq(announcements.authorId, members.id)).where(visibleSubjectCondition(member, announcements.subjectId)).orderBy(desc(announcements.pinned), desc(announcements.createdAt)).limit(1);
  const upcoming = await db.select({ id: projects.id, title: projects.title, dueDate: projects.dueDate, status: projects.status })
    .from(projects).where(and(isNotNull(projects.dueDate), ne(projects.status, "completed"), visibleSubjectCondition(member, projects.subjectId))).orderBy(asc(projects.dueDate)).limit(3);
  const firstName = member.fullName.split(" ")[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const setupMetrics = restricted ? [subjectCount.value, materialCount.value, projectCount.value] : [memberCount.value, subjectCount.value, materialCount.value, projectCount.value];
  const setupProgress = Math.round((setupMetrics.filter(Boolean).length / setupMetrics.length) * 100);

  return (
    <>
      <section className="dashboard-hero">
        <div className="hero-copy">
          <span className="hero-status"><span className="hero-status-dot" />{greeting}, {firstName}</span>
          <h2>{restricted ? <>Your assigned subjects,<br /><em>clearly in view.</em></> : <>Make this semester<br /><em>your best one yet.</em></>}</h2>
          <p>{restricted ? "A focused, read-only view of the subjects your admin has shared with you." : "Less chasing messages. More moving forward. Your subjects, resources and group projects are all ready in one place."}</p>
          <div className="hero-actions">
            <Link href="/subjects" className="btn btn-primary">Explore subjects <ArrowRight /></Link>
            <Link href="/projects" className="btn btn-secondary"><FolderKanban />View projects</Link>
          </div>
        </div>
        <div className="hero-board" aria-label={restricted ? "Assigned access snapshot" : "Current semester snapshot"}>
          <div className="hero-board-top"><span>{restricted ? "Access snapshot" : "Semester snapshot"}</span><ArrowUpRight size={16} /></div>
          <div className="hero-semester">
            <span className="hero-semester-number">{restricted ? String(subjectCount.value).padStart(2, "0") : "03"}</span>
            <div className="hero-semester-copy"><strong>{restricted ? "Selected access" : "Third year"}</strong>{restricted ? "Read-only workspace" : <>First semester<br />2026 study cycle</>}</div>
          </div>
          <div className="hero-board-stats">
            <div className="hero-board-stat"><strong>{subjectCount.value}</strong><span>Subjects</span></div>
            <div className="hero-board-stat"><strong>{materialCount.value}</strong><span>Resources</span></div>
            {restricted ? <div className="hero-board-stat"><strong>Read</strong><span>Access mode</span></div> : <div className="hero-board-stat"><strong>{memberCount.value}</strong><span>Teammates</span></div>}
          </div>
          <div className="hero-board-progress">
            <div className="hero-board-progress-label"><span>{restricted ? "Content available" : "Workspace setup"}</span><span>{setupProgress}%</span></div>
            <div className="hero-board-progress-track"><span style={{ width: `${setupProgress}%` }} /></div>
          </div>
        </div>
        <span className="hero-sticker"><Sparkles />{restricted ? "Your focused workspace" : "Built for your crew"}</span>
      </section>

      <section className="stats-grid" aria-label="Workspace summary">
        {!restricted && <Link href="/team" className="card stat-card"><div className="stat-top"><span className="stat-icon"><Users /></span><span className="stat-trend">Your study crew</span></div><div className="stat-value">{memberCount.value}</div><div className="stat-label">Team members</div></Link>}
        <Link href="/subjects" className="card stat-card"><div className="stat-top"><span className="stat-icon orange"><BookOpen /></span><span className="stat-trend">{restricted ? "Your allowed subjects" : "Year 3 · Semester 1"}</span></div><div className="stat-value">{subjectCount.value}</div><div className="stat-label">{restricted ? "Assigned subjects" : "Active subjects"}</div></Link>
        <Link href="/materials" className="card stat-card"><div className="stat-top"><span className="stat-icon blue"><Megaphone /></span><span className="stat-trend">Shared knowledge</span></div><div className="stat-value">{materialCount.value}</div><div className="stat-label">Study materials</div></Link>
        <Link href="/projects" className="card stat-card"><div className="stat-top"><span className="stat-icon purple"><FolderKanban /></span><span className="stat-trend">Work in motion</span></div><div className="stat-value">{projectCount.value}</div><div className="stat-label">Group projects</div></Link>
      </section>

      <div className="dashboard-grid">
        <section>
          <div className="section-heading"><div><h2>{restricted ? "Your subjects" : "This semester's subjects"}</h2><p>{restricted ? "Selected by your admin" : "Year 3 · First semester"}</p></div><Link href="/subjects" className="text-link">View all years <ArrowRight /></Link></div>
          <div className="subject-grid">
            {currentSubjects.map((subject) => <SubjectCard key={subject.id} subject={subject} materialCount={activityCounts.get(subject.id)?.materials ?? 0} projectCount={activityCounts.get(subject.id)?.projects ?? 0} />)}
          </div>
        </section>
        <aside className="dashboard-side">
          <section className="card announcement-preview">
            <span className="badge badge-orange"><Sparkles />Latest announcement</span>
            {latestAnnouncement ? <>
              <h3>{latestAnnouncement.title}</h3>
              <p>{latestAnnouncement.body}</p>
              <div className="announcement-author"><Avatar name={latestAnnouncement.authorName ?? "Former member"} src={latestAnnouncement.authorId && latestAnnouncement.authorAvatarUpdatedAt ? memberAvatarUrl({ id: latestAnnouncement.authorId, avatarUpdatedAt: latestAnnouncement.authorAvatarUpdatedAt }) : null} size="sm" /><div><strong>{latestAnnouncement.authorName ?? "Former member"}</strong><span>{relativeDate(latestAnnouncement.createdAt)}</span></div></div>
              <Link href="/announcements" className="text-link">Read all updates <ArrowRight /></Link>
            </> : <p>{restricted ? "No announcements have been shared for your subjects yet." : "No announcements yet. Start the conversation with your group."}</p>}
          </section>
          <section className="card deadline-panel">
            <div className="section-heading"><div><h2>Upcoming deadlines</h2><p>Stay a step ahead</p></div><CalendarDays size={19} className="muted" /></div>
            {upcoming.length ? <div className="deadline-list">{upcoming.map((project) => {
              const date = new Date(`${project.dueDate}T12:00:00`);
              return <Link href={`/projects/${project.id}`} className="deadline-row" key={project.id}><div className="deadline-date"><strong>{date.getDate()}</strong><span>{date.toLocaleString("en", { month: "short" })}</span></div><div className="deadline-info"><strong>{project.title}</strong><span>Project deadline</span></div><ArrowRight size={14} /></Link>;
            })}</div> : <div className="deadline-empty"><CalendarDays size={22} /><p>{restricted ? "No upcoming deadlines in your subjects." : "No deadlines yet. Create a project to start tracking one."}</p><Link href="/projects" className="text-link">Go to projects <ArrowRight /></Link></div>}
          </section>
        </aside>
      </div>
    </>
  );
}
