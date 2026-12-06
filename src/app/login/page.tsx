import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { inArray } from "drizzle-orm";
import { BookOpen, FolderKanban, GitFork, Megaphone, Send, Sparkles } from "lucide-react";
import { Brand } from "@/components/ui/Brand";
import { LoginForm } from "@/components/LoginForm";
import { ThemeToggle } from "@/components/ThemeToggle";
import { db } from "@/db";
import { members } from "@/db/schema";
import { getCurrentMember } from "@/lib/auth";
import { developerPortrait, permanentMembers } from "@/lib/permanent-members";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentMember()) redirect("/dashboard");
  const registrations = permanentMembers.map((member) => member.registrationNumber);
  const avatarRows = await db.select({ registrationNumber: members.registrationNumber, avatarData: members.avatarData })
    .from(members).where(inArray(members.registrationNumber, registrations));
  const avatars: Record<string, string> = {};
  for (const row of avatarRows) {
    if (row.avatarData) avatars[row.registrationNumber] = row.avatarData;
  }
  return (
    <main className="login-page">
      <section className="login-story">
        <Brand />
        <div className="login-story-content">
          <span className="eyebrow">Your people. Your projects. Your space.</span>
          <h1>Less chasing.<br /><em>More doing.</em></h1>
          <p>A focused home for your college crew. Find the right notes, know what&apos;s due and keep every group assignment moving forward.</p>
          <div className="login-features">
            <span className="login-feature"><BookOpen />Subjects by semester</span>
            <span className="login-feature"><Megaphone />Group announcements</span>
            <span className="login-feature"><FolderKanban />Project tracking</span>
          </div>
        </div>
        <div className="login-developer">
          <Image src={developerPortrait} alt="Nugusa Mulatu" width={104} height={104} sizes="(max-width: 760px) 72px, 88px" className="developer-portrait" priority />
          <div className="developer-copy">
            <span className="developer-label">Developed by</span>
            <h2>Nugusa Mulatu</h2>
            <div className="developer-links">
              <a href="https://github.com/nugusamulatu67-ux" target="_blank" rel="noreferrer"><GitFork />GitHub</a>
              <a href="https://t.me/nugusamulatu" target="_blank" rel="noreferrer"><Send />@nugusamulatu</a>
            </div>
          </div>
        </div>
        <div className="login-orb" /><div className="login-shape" />
        <div className="login-story-foot">3RD SOFTWARE ENGINEERING STUDENTS GROUP-4 SECTION-2 GROUP HUB</div>
      </section>
      <section className="login-form-side">
        <div className="login-theme"><ThemeToggle /></div>
        <div className="login-form-wrap">
          <span className="eyebrow"><Sparkles size={12} />Welcome back</span>
          <h2>Good to see you.</h2>
          <p>Choose your name, then enter your password to pick up exactly where you left off.</p>
          <LoginForm avatars={avatars} />
        </div>
      </section>
    </main>
  );
}
