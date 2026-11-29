export type AccessLevel = "full" | "restricted";

export type AccessContext = {
  accessLevel: AccessLevel;
  allowedSubjectIds: string[];
};

export type MemberSummary = {
  id: string;
  fullName: string;
  registrationNumber: string;
  role: "admin" | "member";
  accessLevel: AccessLevel;
  github: string | null;
  telegram: string | null;
  avatarUrl: string | null;
  mustChangePassword: boolean;
};

export type MemberAdminSummary = MemberSummary & {
  allowedSubjectIds: string[];
};

export type SubjectSummary = {
  id: string;
  code: string;
  name: string;
  year: number;
  semester: number;
  description: string | null;
  color: string;
};

export type ProjectSummary = {
  id: string;
  title: string;
  description: string;
  subjectId: string | null;
  subjectName: string | null;
  subjectCode: string | null;
  leadId: string | null;
  leadName: string | null;
  status: "planning" | "in_progress" | "review" | "completed";
  progress: number;
  dueDate: string | null;
  members: { id: string; fullName: string; avatarUrl: string | null }[];
};
