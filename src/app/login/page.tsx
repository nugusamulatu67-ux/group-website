import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BookOpen, FolderKanban, Megaphone, Sparkles } from "lucide-react";
import { Brand } from "@/components/ui/Brand";
import { LoginForm } from "@/components/LoginForm";
import { getCurrentMember } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentMember()) redirect("/dashboard");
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
        <div className="login-preview" aria-hidden="true">
          <div className="login-preview-window">
            <div className="login-preview-top"><span /><span /><span /></div>
            <div className="login-preview-row">
              <div className="login-preview-block lime"><strong>03</strong><div className="login-preview-line" /><div className="login-preview-line short" /></div>
              <div className="login-preview-block orange"><strong>6</strong><div className="login-preview-line" /><div className="login-preview-line short" /></div>
            </div>
            <div className="login-preview-row" style={{ marginTop: 9 }}>
              <div className="login-preview-block"><div className="login-preview-line" /><div className="login-preview-line short" /></div>
              <div className="login-preview-block"><div className="login-preview-line" /><div className="login-preview-line short" /></div>
            </div>
          </div>
        </div>
        <div className="login-orb" /><div className="login-shape" />
        <div className="login-story-foot">ONE GROUP. FIVE YEARS. EVERY ASSIGNMENT.</div>
      </section>
      <section className="login-form-side">
        <div className="login-form-wrap">
          <span className="eyebrow"><Sparkles size={12} />Welcome back</span>
          <h2>Good to see you.</h2>
          <p>Sign in to catch up with your group and pick up exactly where you left off.</p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
