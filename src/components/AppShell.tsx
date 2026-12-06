"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BarChart3, Bell, BookOpen, FolderKanban, GraduationCap, Home, LayoutDashboard, LogOut,
  Megaphone, Menu, MonitorPlay, Newspaper, Search, Settings2, Users, X,
} from "lucide-react";
import { Avatar } from "./ui/Avatar";
import { Brand } from "./ui/Brand";
import { ThemeToggle } from "./ThemeToggle";
import type { MemberSummary } from "@/lib/types";
import { isRestrictedMember } from "@/lib/permissions";

const navigation = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/subjects", label: "Subjects", icon: BookOpen },
  { href: "/materials", label: "Materials", icon: GraduationCap },
  { href: "/announcements", label: "Announcements", icon: Megaphone },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/polls", label: "Polls", icon: BarChart3 },
  { href: "/videos", label: "Video hub", icon: MonitorPlay },
  { href: "/news", label: "Tech news", icon: Newspaper },
];

const titles: Record<string, string> = {
  dashboard: "Overview",
  subjects: "Subjects",
  materials: "Study materials",
  announcements: "Announcements",
  projects: "Projects",
  polls: "Polls",
  videos: "Video hub",
  news: "Tech news",
  team: "Our team",
  profile: "My profile",
  search: "Search",
};

export function AppShell({ member, announcementCount, subjectCount, children }: { member: MemberSummary; announcementCount: number; subjectCount: number; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const segment = pathname.split("/")[1] ?? "dashboard";
  const restricted = isRestrictedMember(member);

  useEffect(() => { setMenuOpen(false); }, [pathname]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable;
      if ((event.key === "/" && !isTyping) || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault();
        if (window.innerWidth < 760) router.push("/search");
        else searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [router]);

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="app-shell">
      {menuOpen && <button className="sidebar-overlay" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <Link href="/dashboard" className="brand"><Brand /></Link>
        <button className="icon-button sidebar-close" style={{ position: "absolute", right: 12, top: 15 }} onClick={() => setMenuOpen(false)} aria-label="Close menu"><X /></button>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <span className="nav-label">Workspace</span>
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = segment === href.slice(1);
            return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`nav-link ${active ? "active" : ""}`}><Icon />{label}{href === "/announcements" && announcementCount > 0 && <span className="nav-count">{announcementCount}</span>}</Link>;
          })}
          <span className="nav-label" style={{ marginTop: 16 }}>Our group</span>
          {!restricted && <Link href="/team" aria-current={segment === "team" ? "page" : undefined} className={`nav-link ${segment === "team" ? "active" : ""}`}><Users />Team members</Link>}
          <Link href="/profile" aria-current={segment === "profile" ? "page" : undefined} className={`nav-link ${segment === "profile" ? "active" : ""}`}><Settings2 />My profile</Link>
        </nav>
        <div className="sidebar-spacer" />
        <div className="semester-card">
          <div className="semester-card-top"><span>{restricted ? "Your access" : "Current semester"}</span><GraduationCap size={15} /></div>
          <h3>{restricted ? "Selected subjects" : "3rd year · Semester 1"}</h3>
          <p>{subjectCount} {subjectCount === 1 ? "subject" : "subjects"}. {restricted ? "Read-only workspace." : "One shared goal."}</p>
          <div className="semester-dots">{Array.from({ length: Math.min(6, Math.max(1, subjectCount)) }, (_, index) => <span key={index} />)}</div>
        </div>
        <div className="sidebar-user">
          <Avatar name={member.fullName} src={member.avatarUrl} size="md" />
          <Link href="/profile" className="sidebar-user-info"><strong>{member.fullName}</strong><span>{member.role === "admin" ? "Group admin" : restricted ? "Restricted access" : "Team member"}</span></Link>
          <button className="sidebar-logout" onClick={logout} disabled={loggingOut} aria-label="Log out" title="Log out"><LogOut /><span>{loggingOut ? "Signing out..." : "Log out"}</span></button>
        </div>
      </aside>

      <main className="app-main">
        <header className="topbar">
          <div className="topbar-heading">
            <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu /></button>
            <div><div className="topbar-kicker">Campus Collective</div><h1>{titles[segment] ?? "Workspace"}</h1></div>
          </div>
          <div className="topbar-actions">
            <ThemeToggle />
            <Link href="/search" className="icon-button mobile-search-link" aria-label="Search workspace"><Search /></Link>
            <form className="topbar-search" action="/search" role="search">
              <Search />
              <input ref={searchRef} name="q" type="search" placeholder={restricted ? "Search your subjects..." : "Search anything..."} aria-label="Search workspace" />
              <kbd>⌘ K</kbd>
            </form>
            <Link href="/announcements" className="icon-button notification-button" aria-label="Announcements"><Bell />{announcementCount > 0 && <span className="notification-dot" />}</Link>
            <Link href="/profile" className="topbar-avatar"><Avatar name={member.fullName} src={member.avatarUrl} size="md" /></Link>
          </div>
        </header>
        <div className="page-content">
          <motion.div
            key={pathname}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </div>
      </main>

      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        {[
          { href: "/dashboard", label: "Home", icon: Home },
          { href: "/subjects", label: "Subjects", icon: BookOpen },
          { href: "/announcements", label: "Updates", icon: Megaphone },
          { href: "/projects", label: "Projects", icon: FolderKanban },
          ...(restricted ? [{ href: "/profile", label: "Profile", icon: Settings2 }] : [{ href: "/team", label: "Team", icon: Users }]),
        ].map(({ href, label, icon: Icon }) => {
          const active = segment === href.slice(1);
          return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={active ? "active" : ""}><Icon />{label}</Link>;
        })}
      </nav>
    </div>
  );
}
