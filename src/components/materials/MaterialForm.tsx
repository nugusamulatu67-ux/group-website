"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Link2, LoaderCircle, StickyNote } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { SubjectSummary } from "@/lib/types";

export function MaterialForm({ open, onClose, subjects, defaultSubjectId }: { open: boolean; onClose: () => void; subjects: SubjectSummary[]; defaultSubjectId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [type, setType] = useState<"link" | "note">("link");

  // Reset per session so a reopened form is never stuck on a previous submit.
  useEffect(() => {
    if (!open) return;
    setError("");
    setLoading(false);
  }, [open]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/materials", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        title: form.get("title"), description: form.get("description"), subjectId: form.get("subjectId"), url: type === "link" ? form.get("url") : "",
      }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onClose();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to share material.");
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Share study material" description="Give your group something useful to learn from.">
      <form onSubmit={submit}>
        {error && <div className="form-message error">{error}</div>}
        <div className="material-type-switch">
          <button type="button" className={type === "link" ? "active" : ""} onClick={() => setType("link")}><Link2 />Useful link</button>
          <button type="button" className={type === "note" ? "active" : ""} onClick={() => setType("note")}><StickyNote />Study note</button>
        </div>
        <div className="form-grid">
          <div className="field full"><label htmlFor="material-title">Title</label><input id="material-title" name="title" placeholder="What should your group know?" required /></div>
          <div className="field full"><label htmlFor="material-subject">Subject <span>(optional)</span></label><select id="material-subject" name="subjectId" defaultValue={defaultSubjectId ?? ""}><option value="">General resource</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} — {subject.name}</option>)}</select></div>
          {type === "link" && <div className="field full"><label htmlFor="material-url">Resource URL</label><input id="material-url" name="url" type="url" placeholder="https://..." required /></div>}
          <div className="field full"><label htmlFor="material-description">{type === "note" ? "Your note" : "Why is this useful?"} <span>(optional)</span></label><textarea id="material-description" name="description" placeholder={type === "note" ? "Write the key points you want to remember..." : "Add context, a chapter name or a quick summary..."} style={{ minHeight: 135 }} /></div>
        </div>
        <div className="form-footer"><button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={loading}>{loading && <LoaderCircle className="spin" />}Share with group</button></div>
      </form>
    </Modal>
  );
}
