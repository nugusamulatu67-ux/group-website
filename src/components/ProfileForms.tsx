"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, GitFork, LoaderCircle, LockKeyhole, Send } from "lucide-react";
import type { MemberSummary } from "@/lib/types";

export function PasswordForm({ mustChange }: { mustChange: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);
    const form = new FormData(event.currentTarget);
    const formElement = event.currentTarget;
    if (form.get("newPassword") !== form.get("confirmPassword")) { setError("The new passwords do not match."); return; }
    setLoading(true);
    try {
      const response = await fetch("/api/auth/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword: form.get("currentPassword"), newPassword: form.get("newPassword") }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      formElement.reset();
      setSuccess(true);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to change password.");
    } finally { setLoading(false); }
  }

  return <section className="card form-card"><h2>Change your password</h2><p>Use a unique password that you do not use anywhere else.</p>{error && <div className="form-message error">{error}</div>}{success && <div className="form-message"><CheckCircle2 size={14} style={{ verticalAlign: "middle", marginRight: 5 }} />Your password has been updated.</div>}<form onSubmit={submit}><div className="form-grid"><div className="field full"><label htmlFor="current-password">Current password</label><input id="current-password" name="currentPassword" type="password" autoComplete="current-password" required /></div><div className="field"><label htmlFor="new-password">New password</label><input id="new-password" name="newPassword" type="password" minLength={8} autoComplete="new-password" placeholder="At least 8 characters" required /></div><div className="field"><label htmlFor="confirm-password">Confirm new password</label><input id="confirm-password" name="confirmPassword" type="password" minLength={8} autoComplete="new-password" required /></div></div><div className="form-footer"><span className="field-hint" style={{ marginRight: "auto" }}>{mustChange ? "Please replace your temporary password now." : <><LockKeyhole size={11} style={{ verticalAlign: "middle" }} /> Your account security matters.</>}</span><button className="btn btn-primary" disabled={loading}>{loading && <LoaderCircle className="spin" />}Update password</button></div></form></section>;
}

export function SocialForm({ member }: { member: MemberSummary }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setError(""); setSuccess(false);
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/members/${member.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName: member.fullName, registrationNumber: member.registrationNumber, role: member.role, github: form.get("github"), telegram: form.get("telegram") }) });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Unable to update social links.");
    else { setSuccess(true); router.refresh(); }
    setLoading(false);
  }

  return <section className="card form-card"><h2>Social profiles</h2><p>Add the links your teammates should use to reach you.</p>{error && <div className="form-message error">{error}</div>}{success && <div className="form-message"><CheckCircle2 size={14} style={{ verticalAlign: "middle", marginRight: 5 }} />Profiles updated.</div>}<form onSubmit={submit}><div className="form-grid"><div className="field"><label htmlFor="profile-github"><GitFork size={12} style={{ verticalAlign: "middle" }} /> GitHub</label><input id="profile-github" name="github" defaultValue={member.github ?? ""} placeholder="username or https://github.com/username" /></div><div className="field"><label htmlFor="profile-telegram"><Send size={12} style={{ verticalAlign: "middle" }} /> Telegram</label><input id="profile-telegram" name="telegram" defaultValue={member.telegram ?? ""} placeholder="username or https://t.me/username" /></div></div><div className="form-footer"><button className="btn btn-primary" disabled={loading}>{loading && <LoaderCircle className="spin" />}Save profiles</button></div></form></section>;
}
