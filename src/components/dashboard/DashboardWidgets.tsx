"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, ChevronUp, LoaderCircle, Settings2, X } from "lucide-react";
import { Reveal } from "@/components/ui/motion";
import type { DashboardWidgetId } from "@/lib/types";

export type DashboardWidget = { id: DashboardWidgetId; label: string; node: React.ReactNode };

export function DashboardWidgets({ widgets, initialOrder, initialHidden }: { widgets: DashboardWidget[]; initialOrder: DashboardWidgetId[]; initialHidden: DashboardWidgetId[] }) {
  const router = useRouter();
  const [order, setOrder] = useState<DashboardWidgetId[]>(() => {
    const known = widgets.map((widget) => widget.id);
    const merged = [...initialOrder.filter((id) => known.includes(id)), ...known.filter((id) => !initialOrder.includes(id))];
    return merged;
  });
  const [hidden, setHidden] = useState<DashboardWidgetId[]>(initialHidden);
  const [customizing, setCustomizing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const byId = useMemo(() => new Map(widgets.map((widget) => [widget.id, widget])), [widgets]);
  const visible = order.filter((id) => !hidden.includes(id) && byId.has(id));

  function move(index: number, direction: -1 | 1) {
    setOrder((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function toggle(id: DashboardWidgetId) {
    setHidden((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/dashboard/widgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order, hidden }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save your layout.");
      setCustomizing(false);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save your layout.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="dashboard-widgets">
      <div className="widget-toolbar">
        <span className="muted" style={{ fontSize: 11 }}>Your overview, your way.</span>
        {!customizing && <button className="btn btn-secondary btn-small" onClick={() => { setCustomizing(true); setError(""); }}><Settings2 />Customize</button>}
      </div>

      {customizing && (
        <div className="widget-customize card">
          <div className="widget-customize-head">
            <div><h3>Customize widgets</h3><p>Show or hide cards and reorder them. Your layout is saved to your profile.</p></div>
            <button className="icon-button" aria-label="Close customize" onClick={() => setCustomizing(false)}><X /></button>
          </div>
          {error && <div className="form-message error">{error}</div>}
          <ul className="widget-customize-list">
            {order.map((id, index) => {
              const widget = byId.get(id);
              if (!widget) return null;
              const isHidden = hidden.includes(id);
              return (
                <li key={id} className={isHidden ? "hidden-widget" : ""}>
                  <label className="widget-toggle">
                    <input type="checkbox" checked={!isHidden} onChange={() => toggle(id)} />
                    <span>{widget.label}</span>
                  </label>
                  <div className="widget-move">
                    <button className="icon-button" aria-label={`Move ${widget.label} up`} disabled={index === 0} onClick={() => move(index, -1)}><ChevronUp /></button>
                    <button className="icon-button" aria-label={`Move ${widget.label} down`} disabled={index === order.length - 1} onClick={() => move(index, 1)}><ChevronDown /></button>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="form-footer">
            <button className="btn btn-secondary" onClick={() => setCustomizing(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving} onClick={save}>{saving ? <LoaderCircle className="spin" /> : <Check />}Save layout</button>
          </div>
        </div>
      )}

      <div className="widget-stack">
        {visible.map((id, index) => (
          <Reveal key={id} delay={index * 0.06} className="widget-block">
            {byId.get(id)?.node}
          </Reveal>
        ))}
      </div>
    </div>
  );
}