"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { SubjectSummary } from "@/lib/types";

const colors = [
  { value: "sage", label: "Sage" },
  { value: "orange", label: "Apricot" },
  { value: "blue", label: "Sky" },
  { value: "purple", label: "Lavender" },
  { value: "rose", label: "Rose" },
];

export function SubjectForm({ open, onClose, subject, year, semester }: {
  open: boolean;
  onClose: () => void;
  subject?: SubjectSummary | null;
  year: number;
  semester: number;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [color, setColor] = useState(subject?.color ?? "sage");

  // Reset per session so reopened forms never show values from a previous save.
  useEffect(() => {
    if (!open) return;
    setColor(subject?.color ?? "sage");
    setError("");
    setLoading(false);
  }, [open]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get("name"), code: form.get("code"), year: Number(form.get("year")), semester: Number(form.get("semester")),
      description: form.get("description"), color,
    };
    try {
      const response = await fetch(subject ? `/api/subjects/${subject.id}` : "/api/subjects", {
        method: subject ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onClose();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save subject.");
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={subject ? "Edit subject" : "Add a subject"} description="Organize your curriculum by academic year and semester.">
      <form onSubmit={submit}>
        {error && <div className="form-message error">{error}</div>}
        <div className="form-grid">
          <div className="field full"><label htmlFor="subject-name">Subject name</label><input id="subject-name" name="name" defaultValue={subject?.name} placeholder="e.g. Advanced Database" required /></div>
          <div className="field"><label htmlFor="subject-code">Subject code</label><input id="subject-code" name="code" defaultValue={subject?.code} placeholder="e.g. ADB 304" required /></div>
          <div className="field"><label htmlFor="subject-year">Academic year</label><select id="subject-year" name="year" defaultValue={subject?.year ?? year}>{[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}{value === 1 ? "st" : value === 2 ? "nd" : value === 3 ? "rd" : "th"} year</option>)}</select></div>
          <div className="field"><label htmlFor="subject-semester">Semester</label><select id="subject-semester" name="semester" defaultValue={subject?.semester ?? semester}><option value={1}>First semester</option><option value={2}>Second semester</option></select></div>
          <div className="field full"><label htmlFor="subject-description">Description <span>(optional)</span></label><textarea id="subject-description" name="description" defaultValue={subject?.description ?? ""} placeholder="A short note about this subject..." /></div>
          <div className="field full"><label>Card color</label><div className="color-options">{colors.map((item) => <button key={item.value} type="button" className={`color-option color-${item.value} ${color === item.value ? "selected" : ""}`} onClick={() => setColor(item.value)} aria-label={item.label} title={item.label}>{color === item.value && "✓"}</button>)}</div></div>
        </div>
        <div className="form-footer"><button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={loading}>{loading ? <LoaderCircle className="spin" /> : null}{subject ? "Save changes" : "Add subject"}</button></div>
      </form>
    </Modal>
  );
}
