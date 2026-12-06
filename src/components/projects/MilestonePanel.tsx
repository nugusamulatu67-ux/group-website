"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ListChecks, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/format";

type Milestone = { id: string; title: string; completed: boolean; dueDate: string | null };

export function MilestonePanel({ projectId, initialMilestones, canManage }: { projectId: string; initialMilestones: Milestone[]; canManage: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState(initialMilestones);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Server responses (after add/complete/remove and router.refresh) are the source of truth.
  useEffect(() => {
    setItems(initialMilestones);
  }, [initialMilestones]);

  async function update(id: string, data: { completed?: boolean }) {
    setBusy(id);
    const response = await fetch(`/api/milestones/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (response.ok) setItems((current) => current.map((item) => item.id === id ? { ...item, ...data } : item));
    else setError((await response.json()).error || "Unable to update milestone.");
    setBusy(null);
    router.refresh();
  }

  async function remove(id: string) {
    setBusy(id);
    const response = await fetch(`/api/milestones/${id}`, { method: "DELETE" });
    if (response.ok) setItems((current) => current.filter((item) => item.id !== id));
    else setError((await response.json()).error || "Unable to remove milestone.");
    setBusy(null);
    router.refresh();
  }

  async function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("new");
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/projects/${projectId}/milestones`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: form.get("title"), dueDate: form.get("dueDate") }) });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Unable to add milestone.");
    else { setOpen(false); router.refresh(); }
    setBusy(null);
  }

  return (
    <section className="card milestone-panel">
      <div className="section-heading"><div><h2>Milestones</h2><p>{items.filter((item) => item.completed).length} of {items.length} completed</p></div>{canManage && <button className="btn btn-secondary btn-sm" onClick={() => setOpen(true)}><Plus />Add milestone</button>}</div>
      {error && <div className="form-message error">{error}</div>}
      {items.length ? items.map((item) => <div className="milestone-row" key={item.id}><button className={`milestone-check ${item.completed ? "completed" : ""}`} disabled={!canManage || busy === item.id} onClick={() => update(item.id, { completed: !item.completed })} aria-label={item.completed ? `Mark ${item.title} incomplete` : `Complete ${item.title}`}>{busy === item.id ? <LoaderCircle className="spin" /> : item.completed ? <Check /> : null}</button><div className={`milestone-info ${item.completed ? "completed" : ""}`}><strong>{item.title}</strong>{item.dueDate && <span>Due {formatDate(item.dueDate)}</span>}</div>{canManage && <button className="icon-button danger-icon" disabled={busy === item.id} onClick={() => remove(item.id)} aria-label={`Remove ${item.title}`}><Trash2 /></button>}</div>) : <EmptyState icon={<ListChecks />} title="Break the work into steps" description="Add milestones so everyone knows what done looks like." action={canManage ? <button className="btn btn-secondary" onClick={() => setOpen(true)}><Plus />Add first milestone</button> : undefined} />}
      <Modal open={open} onClose={() => setOpen(false)} title="Add a milestone" description="A small, clear step toward the finished project.">
        <form onSubmit={add}>{error && <div className="form-message error">{error}</div>}<div className="form-grid"><div className="field full"><label htmlFor="milestone-title">Milestone</label><input id="milestone-title" name="title" placeholder="e.g. Finish the database design" required /></div><div className="field full"><label htmlFor="milestone-date">Deadline <span>(optional)</span></label><input id="milestone-date" name="dueDate" type="date" /></div></div><div className="form-footer"><button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button><button className="btn btn-primary" disabled={busy === "new"}>{busy === "new" && <LoaderCircle className="spin" />}Add milestone</button></div></form>
      </Modal>
    </section>
  );
}
