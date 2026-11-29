import type { Metadata } from "next";
import Link from "next/link";
import { and, like, or } from "drizzle-orm";
import { ArrowRight, BookOpen, FileText, FolderKanban, Megaphone, Search, Users } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { db } from "@/db";
import { announcements, materials, members, projects, subjects } from "@/db/schema";
import { requireMember } from "@/lib/auth";
import { visibleSubjectCondition } from "@/lib/access";
import { isRestrictedMember } from "@/lib/permissions";

export const metadata: Metadata = { title: "Search" };
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const member = await requireMember();
  const restricted = isRestrictedMember(member);
  const { q = "" } = await searchParams;
  const query = q.trim();
  const pattern = `%${query}%`;
  const results = query.length >= 2 ? await Promise.all([
    db.select({ id: subjects.id, title: subjects.name, subtitle: subjects.code }).from(subjects).where(and(or(like(subjects.name, pattern), like(subjects.code, pattern)), visibleSubjectCondition(member, subjects.id))).limit(8),
    db.select({ id: materials.id, title: materials.title, subtitle: materials.description }).from(materials).where(and(or(like(materials.title, pattern), like(materials.description, pattern)), visibleSubjectCondition(member, materials.subjectId))).limit(8),
    db.select({ id: announcements.id, title: announcements.title, subtitle: announcements.body }).from(announcements).where(and(or(like(announcements.title, pattern), like(announcements.body, pattern)), visibleSubjectCondition(member, announcements.subjectId))).limit(8),
    db.select({ id: projects.id, title: projects.title, subtitle: projects.description }).from(projects).where(and(or(like(projects.title, pattern), like(projects.description, pattern)), visibleSubjectCondition(member, projects.subjectId))).limit(8),
    restricted ? Promise.resolve([]) : db.select({ id: members.id, title: members.fullName, subtitle: members.registrationNumber }).from(members).where(or(like(members.fullName, pattern), like(members.registrationNumber, pattern))).limit(8),
  ]) : [[], [], [], [], []];
  const groups = [
    { title: "Subjects", icon: BookOpen, href: "/subjects", items: results[0] },
    { title: "Materials", icon: FileText, href: "/materials", items: results[1] },
    { title: "Announcements", icon: Megaphone, href: "/announcements", items: results[2] },
    { title: "Projects", icon: FolderKanban, href: "/projects", items: results[3] },
    ...(restricted ? [] : [{ title: "Team members", icon: Users, href: "/team", items: results[4] }]),
  ];
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);
  return (
    <>
      <div className="page-intro"><div><span className="eyebrow">Find it faster</span><h2 className="page-title">Search your workspace.</h2><p className="page-subtitle">{restricted ? "Search only the subjects and content your admin has shared with you." : "Look across subjects, resources, announcements, projects and people."}</p></div></div>
      <form action="/search" className="topbar-search" style={{ width: "100%", height: 52, marginBottom: 30, padding: "0 17px" }}><Search /><input name="q" defaultValue={query} placeholder={restricted ? "Search your allowed subjects and content..." : "Try “database”, a project title, or a teammate’s name..."} style={{ fontSize: 14 }} autoFocus /><button className="btn btn-primary btn-sm" type="submit">Search</button></form>
      {query.length < 2 ? <EmptyState icon={<Search />} title="What are you looking for?" description="Enter at least two characters to search the whole workspace." /> : total === 0 ? <EmptyState icon={<Search />} title={`No results for “${query}”`} description="Try a different spelling, a shorter phrase or another keyword." /> : <><p className="muted" style={{ fontSize: 11, marginBottom: 20 }}>{total} {total === 1 ? "result" : "results"} for “{query}”</p>{groups.filter((group) => group.items.length).map((group) => <section className="search-section" key={group.title}><h2>{group.title}</h2><div className="card search-results">{group.items.map((item) => <Link key={item.id} href={`${group.title === "Subjects" || group.title === "Projects" ? `${group.href}/${item.id}` : group.href}`} className="search-result"><span className="search-result-icon"><group.icon /></span><span className="search-result-info"><strong>{item.title}</strong><span>{item.subtitle ?? "Open to view details"}</span></span><ArrowRight /></Link>)}</div></section>)}</>}
    </>
  );
}
