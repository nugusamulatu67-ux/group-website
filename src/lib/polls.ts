import "server-only";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { members, pollOptions, polls, pollVotes, subjects } from "@/db/schema";
import { visibleSubjectCondition, type AccessViewer } from "./access";
import type { PollSummary } from "./types";

export async function getPolls(viewer: AccessViewer, memberId: string): Promise<PollSummary[]> {
  try {
    return await loadPolls(viewer, memberId);
  } catch {
    // Polls tables may not exist yet on an un-migrated database.
    return [];
  }
}

async function loadPolls(viewer: AccessViewer, memberId: string): Promise<PollSummary[]> {
  const rows = await db.select({
    id: polls.id,
    question: polls.question,
    subjectId: polls.subjectId,
    subjectCode: subjects.code,
    authorId: polls.authorId,
    authorName: members.fullName,
    closed: polls.closed,
    createdAt: polls.createdAt,
  })
    .from(polls)
    .leftJoin(subjects, eq(polls.subjectId, subjects.id))
    .leftJoin(members, eq(polls.authorId, members.id))
    .where(visibleSubjectCondition(viewer, polls.subjectId))
    .orderBy(desc(polls.createdAt));

  if (!rows.length) return [];
  const ids = rows.map((row) => row.id);

  const [optionRows, voteRows] = await Promise.all([
    db.select({ id: pollOptions.id, pollId: pollOptions.pollId, text: pollOptions.text })
      .from(pollOptions).where(inArray(pollOptions.pollId, ids)).orderBy(asc(pollOptions.position)),
    db.select({ pollId: pollVotes.pollId, optionId: pollVotes.optionId, memberId: pollVotes.memberId })
      .from(pollVotes).where(inArray(pollVotes.pollId, ids)),
  ]);

  const optionsByPoll = new Map<string, { id: string; text: string; votes: number }[]>();
  for (const option of optionRows) {
    const list = optionsByPoll.get(option.pollId) ?? [];
    list.push({ id: option.id, text: option.text, votes: 0 });
    optionsByPoll.set(option.pollId, list);
  }
  const myVote = new Map<string, string>();
  for (const vote of voteRows) {
    const list = optionsByPoll.get(vote.pollId);
    const target = list?.find((option) => option.id === vote.optionId);
    if (target) target.votes += 1;
    if (vote.memberId === memberId) myVote.set(vote.pollId, vote.optionId);
  }

  return rows.map((row) => {
    const options = optionsByPoll.get(row.id) ?? [];
    return {
      id: row.id,
      question: row.question,
      subjectId: row.subjectId,
      subjectCode: row.subjectCode,
      authorId: row.authorId,
      authorName: row.authorName,
      closed: row.closed,
      createdAt: row.createdAt,
      options,
      totalVotes: options.reduce((sum, option) => sum + option.votes, 0),
      myOptionId: myVote.get(row.id) ?? null,
    };
  });
}