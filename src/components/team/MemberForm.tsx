"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GitFork, LoaderCircle, Send } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { MemberSummary } from "@/lib/types";

export function MemberForm({ open, onClose, member, currentMember }: { open: boolean; onClose: () => void; member?: MemberSummary | null; currentMember: MemberSummary }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    try {
      const response = await fetch(member ? `/api/members/${member.id}` : "/api/members", {
        method: member ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
          fullName: form.get("fullName"), registrationNumber: form.get("registrationNumber"), github: form.get("github"),
          telegram: form.get("telegram"), role: form.get("role"), ...(password ? { password } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onClose();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save member.");
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={member ? "Edit team member" : "Add a team member"} description={member ? "Update their details, social links or access." : "Expand your group for assignments that need more hands."}>
      <form onSubmit={submit}>
        {error && <div className="form-message error">{error}</div>}
        <div className="form-grid">
          <div className="field full"><label htmlFor="member-name">Full name</label><input id="member-name" name="fullName" defaultValue={member?.fullName} placeholder="e.g. Selam Jima" required /></div>
          <div className="field"><label htmlFor="member-registration">Registration number</label><input id="member-registration" name="registrationNumber" defaultValue={member?.registrationNumber} placeholder="e.g. 2010/17" required /></div>
          <div className="field"><label htmlFor="member-role">Workspace role</label><select id="member-role" name="role" defaultValue={member?.role ?? "member"} disabled={member?.id === currentMember.id}><option value="member">Team member</option><option value="admin">Admin</option></select></div>
          <div className="field"><label htmlFor="member-github">GitHub</label><div style={{ position: "relative" }}><GitFork size={15} style={{ position: "absolute", left: 12, top: 13, color: "var(--muted)" }} /><input id="member-github" name="github" defaultValue={member?.github ?? ""} placeholder="username or profile URL" style={{ paddingLeft: 36 }} /></div></div>
          <div className="field"><label htmlFor="member-telegram">Telegram</label><div style={{ position: "relative" }}><Send size={14} style={{ position: "absolute", left: 12, top: 13, color: "var(--muted)" }} /><input id="member-telegram" name="telegram" defaultValue={member?.telegram ?? ""} placeholder="username or profile URL" style={{ paddingLeft: 36 }} /></div></div>
          <div className="field full"><label htmlFor="member-password">{member ? "Reset password" : "Temporary password"} <span>{member ? "(leave blank to keep current)" : ""}</span></label><input id="member-password" name="password" type="password" minLength={member ? undefined : 8} placeholder={member ? "Enter a new password to reset" : "At least 8 characters"} autoComplete="new-password" required={!member} /><span className="field-hint">{member ? "The member will be asked to change it after signing in." : "Share it privately. The member will choose a new password on first sign-in."}</span></div>
        </div>
        <div className="form-footer"><button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={loading}>{loading && <LoaderCircle className="spin" />}{member ? "Save member" : "Add member"}</button></div>
      </form>
    </Modal>
  );
}
