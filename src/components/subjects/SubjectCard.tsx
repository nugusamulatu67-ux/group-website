import Link from "next/link";
import { ArrowUpRight, BookOpen, ClipboardList, Code2, Cpu, Database, ShieldCheck, Wrench } from "lucide-react";
import type { SubjectSummary } from "@/lib/types";

const icons: Record<string, typeof BookOpen> = {
  sage: BookOpen,
  orange: Cpu,
  blue: ShieldCheck,
  purple: Database,
  rose: Wrench,
};

export function SubjectIcon({ color, code }: { color: string; code: string }) {
  const Icon = code.toUpperCase().includes("WDP") ? Code2 : code.toUpperCase().includes("RE") ? ClipboardList : icons[color] ?? BookOpen;
  return <span className={`subject-icon ${color}`}><Icon /></span>;
}

export function SubjectCard({ subject, projectCount = 0, materialCount = 0, actions }: { subject: SubjectSummary; projectCount?: number; materialCount?: number; actions?: React.ReactNode }) {
  const card = (
    <Link href={`/subjects/${subject.id}`} className="card subject-card">
      <div className="subject-card-top"><SubjectIcon color={subject.color} code={subject.code} /><span className="code">{subject.code}</span></div>
      <h3>{subject.name}</h3>
      <div className="subject-card-footer">
        <span><BookOpen />{materialCount} resources · {projectCount} projects</span>
        <span className="subject-card-arrow"><ArrowUpRight /></span>
      </div>
    </Link>
  );
  return actions ? <div className="subject-admin-card"><div>{card}</div><div className="subject-admin-actions">{actions}</div></div> : card;
}
