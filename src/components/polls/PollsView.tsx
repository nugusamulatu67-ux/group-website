"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, Check, Lock, Plus, Trash2, Unlock } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { HoverLift, Reveal } from "@/components/ui/motion";
import { PollForm } from "./PollForm";
import { canWriteWorkspace } from "@/lib/permissions";
import { relativeDate } from "@/lib/format";
import type { MemberSummary, PollSummary, SubjectSummary } from "@/lib/types";

export function PollsView({ polls, subjects, member, startOpen }: { polls: PollSummary[]; subjects: SubjectSummary[]; member: MemberSummary; startOpen: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(startOpen);
  const [busy, setBusy] = useState<string | null>(null);
  const canWrite = canWriteWorkspace(member);
  const restricted = !canWrite;

  useEffect(() => {
    if (startOpen) setOpen(true);
  }, [startOpen]);

  async function vote(pollId: string, optionId: string) {
    if (!canWrite || busy) return;
    setBusy(pollId);
    const response = await fetch(`/api/polls/${pollId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optionId }),
    });
    if (!response.ok) window.alert((await response.json()).error || "Unable to vote.");
    setBusy(null);
    router.refresh();
  }

  async function toggleClosed(poll: PollSummary) {
    setBusy(poll.id);
    const response = await fetch(`/api/polls/${poll.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ closed: !poll.closed }),
    });
    if (!response.ok) window.alert((await response.json()).error || "Unable to update the poll.");
    setBusy(null);
    router.refresh();
  }

  async function remove(poll: PollSummary) {
    if (!window.confirm("Remove this poll and its votes?")) return;
    setBusy(poll.id);
    const response = await fetch(`/api/polls/${poll.id}`, { method: "DELETE" });
    if (!response.ok) window.alert((await response.json()).error || "Unable to remove the poll.");
    setBusy(null);
    router.refresh();
  }

  return (
    <>
      <Reveal>
        <div className="page-intro">
          <div>
            <span className="eyebrow">Decide together</span>
            <h2 className="page-title">Quick polls, clear answers.</h2>
            <p className="page-subtitle">{restricted ? "Vote on group decisions shared with your subjects." : "Settle topics, meeting times and group decisions in seconds — no endless chat threads."}</p>
          </div>
          <div className="page-actions">{restricted ? <span className="badge badge-orange">Read-only access</span> : <button className="btn btn-primary" onClick={() => setOpen(true)}><Plus />New poll</button>}</div>
        </div>
      </Reveal>

      {polls.length ? <div className="poll-list">{polls.map((poll, index) => {
        const canManage = canWrite && (poll.authorId === member.id || member.role === "admin");
        const maxVotes = Math.max(1, ...poll.options.map((option) => option.votes));
        return (
          <Reveal key={poll.id} delay={index * 0.05}>
            <HoverLift>
              <article className={`card poll-card ${poll.closed ? "closed" : ""}`}>
                <div className="poll-card-head">
                  <div className="poll-card-title">
                    {poll.subjectCode ? <span className="badge">{poll.subjectCode}</span> : <span className="badge badge-orange">General</span>}
                    {poll.closed && <span className="badge badge-neutral"><Lock />Closed</span>}
                    <h3>{poll.question}</h3>
                  </div>
                  {canManage && <div className="poll-card-actions">
                    <button className="icon-button" aria-label={poll.closed ? "Reopen poll" : "Close poll"} disabled={busy === poll.id} onClick={() => toggleClosed(poll)}>{poll.closed ? <Unlock /> : <Lock />}</button>
                    <button className="icon-button danger-icon" aria-label="Remove poll" disabled={busy === poll.id} onClick={() => remove(poll)}><Trash2 /></button>
                  </div>}
                </div>

                <div className="poll-options">
                  {poll.options.map((option) => {
                    const percent = poll.totalVotes ? Math.round((option.votes / poll.totalVotes) * 100) : 0;
                    const mine = poll.myOptionId === option.id;
                    return (
                      <button
                        type="button"
                        key={option.id}
                        className={`poll-option ${mine ? "mine" : ""}`}
                        onClick={() => vote(poll.id, option.id)}
                        disabled={!canWrite || poll.closed || busy === poll.id}
                      >
                        <span className="poll-bar" style={{ width: `${(option.votes / maxVotes) * 100}%` }} />
                        <span className="poll-option-label">{option.text}{mine && <Check />}</span>
                        <span className="poll-option-votes">{option.votes} · {percent}%</span>
                      </button>
                    );
                  })}
                </div>

                <div className="poll-card-foot">
                  <span className="poll-total"><BarChart3 />{poll.totalVotes} {poll.totalVotes === 1 ? "vote" : "votes"}</span>
                  {poll.authorName && <span className="poll-author"><Avatar name={poll.authorName} size="sm" /><span>{poll.authorName} · {relativeDate(poll.createdAt)}</span></span>}
                  {poll.closed && <span className="poll-closed-note">Voting closed</span>}
                </div>
              </article>
            </HoverLift>
          </Reveal>
        );
      })}</div> : <EmptyState icon={<BarChart3 />} title={restricted ? "No polls yet" : "Ask your group anything"} description={restricted ? "Polls shared for your subjects will appear here." : "Create a quick poll to decide a topic, a time to meet, or anything else together."} action={canWrite ? <button className="btn btn-primary" onClick={() => setOpen(true)}><Plus />Create the first poll</button> : undefined} />}

      {canWrite && <PollForm open={open} onClose={() => setOpen(false)} subjects={subjects} />}
    </>
  );
}