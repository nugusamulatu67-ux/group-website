"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { SubjectSummary } from "@/lib/types";

export type AnnouncementItem = {
  id: string;
  title: string;
  body: string;
  category: "general" | "deadline" | "reminder";
  subjectId: string | null;
  subjectName: string | null;
  authorId: string | null;
  authorName: string | null;
  authorAvatarUpdatedAt: string | null;
  pinned: boolean;
  createdAt: string;
};

export function AnnouncementForm({ open, onClose, subjects, announcement, isAdmin }: { open: boolean; onClose: () => void; subjects: SubjectSummary[]; announcement?: AnnouncementItem | null; isAdmin: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pinned, setPinned] = useState(announcement?.pinned ?? false);

  // Reset per session so reopened forms never show values from a previous save.
  useEffect(() => {
    if (!open) return;
    setPinned(announcement?.pinned ?? false);
    setError("");
    setLoading(false);
  }, [open, announcement]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(announcement ? `/api/announcements/${announcement.id}` : "/api/announcements", {
        method: announcement ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
          title: form.get("title"), body: form.get("body"), category: form.get("category"), subjectId: form.get("subjectId"), pinned,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onClose();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save announcement.");
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={announcement ? "Edit announcement" : "Post an announcement"} description="Keep the whole group in the loop." large>
      <form onSubmit={submit}>
        {error && <div className="form-message error">{error}</div>}
        <div className="form-grid">
          <div className="field full"><label htmlFor="announcement-title">Title</label><input id="announcement-title" name="title" defaultValue={announcement?.title} placeholder="What does the group need to know?" required /></div>
          <div className="field"><label htmlFor="announcement-category">Category</label><select id="announcement-category" name="category" defaultValue={announcement?.category ?? "general"}><option value="general">General update</option><option value="deadline">Deadline</option><option value="reminder">Reminder</option></select></div>
          <div className="field"><label htmlFor="announcement-subject">Related subject <span>(optional)</span></label><select id="announcement-subject" name="subjectId" defaultValue={announcement?.subjectId ?? ""}><option value="">Whole group</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} — {subject.name}</option>)}</select></div>
          <div className="field full"><label htmlFor="announcement-body">Message</label><textarea id="announcement-body" name="body" defaultValue={announcement?.body} placeholder="Write a clear, useful update for your group..." style={{ minHeight: 155 }} required /></div>
          {isAdmin && <div className="field full"><label className="checkbox-field"><input type="checkbox" checked={pinned} onChange={(event) => setPinned(event.target.checked)} />Pin this announcement to the top</label></div>}
        </div>
        <div className="form-footer"><button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={loading}>{loading && <LoaderCircle className="spin" />}{announcement ? "Save changes" : "Post announcement"}</button></div>
      </form>
    </Modal>
  );
}
