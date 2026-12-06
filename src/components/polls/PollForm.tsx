"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Plus, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { SubjectSummary } from "@/lib/types";

export function PollForm({ open, onClose, subjects }: { open: boolean; onClose: () => void; subjects: SubjectSummary[] }) {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setQuestion("");
    setSubjectId("");
    setOptions(["", ""]);
    setError("");
    setLoading(false);
  }, [open]);

  function updateOption(index: number, value: string) {
    setOptions((current) => current.map((option, i) => (i === index ? value : option)));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, subjectId, options }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to create the poll.");
      onClose();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create the poll.");
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Create a quick poll" description="Decide topics, meeting times or anything as a group.">
      <form onSubmit={submit}>
        {error && <div className="form-message error">{error}</div>}
        <div className="field">
          <label htmlFor="poll-question">Question</label>
          <input id="poll-question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="e.g. When should we meet to work on the project?" required minLength={3} maxLength={180} />
        </div>
        <div className="field">
          <label htmlFor="poll-subject">Subject <span>(optional)</span></label>
          <select id="poll-subject" value={subjectId} onChange={(event) => setSubjectId(event.target.value)}>
            <option value="">General group poll</option>
            {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} — {subject.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Options</label>
          <div className="poll-option-inputs">
            {options.map((option, index) => (
              <div className="poll-option-input" key={index}>
                <input value={option} onChange={(event) => updateOption(index, event.target.value)} placeholder={`Option ${index + 1}`} required maxLength={120} />
                <button type="button" className="icon-button danger-icon" aria-label={`Remove option ${index + 1}`} disabled={options.length <= 2} onClick={() => setOptions((current) => current.filter((_, i) => i !== index))}><Trash2 /></button>
              </div>
            ))}
          </div>
          {options.length < 8 && <button type="button" className="btn btn-secondary btn-small" onClick={() => setOptions((current) => [...current, ""])}><Plus />Add option</button>}
        </div>
        <div className="form-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={loading}>{loading && <LoaderCircle className="spin" />}Create poll</button>
        </div>
      </form>
    </Modal>
  );
}