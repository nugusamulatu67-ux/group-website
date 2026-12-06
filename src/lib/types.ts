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

export type PollOptionSummary = {
  id: string;
  text: string;
  votes: number;
};

export type PollSummary = {
  id: string;
  question: string;
  subjectId: string | null;
  subjectCode: string | null;
  authorId: string | null;
  authorName: string | null;
  closed: boolean;
  createdAt: string;
  options: PollOptionSummary[];
  totalVotes: number;
  myOptionId: string | null;
};

export type DashboardWidgetId =
  | "stats"
  | "subjects"
  | "announcements"
  | "deadlines"
  | "polls";

export type DashboardWidgetLayout = {
  order: DashboardWidgetId[];
  hidden: DashboardWidgetId[];
};

export type NewsSource = "hackernews" | "devto";

export type NewsItem = {
  id: string;
  source: NewsSource;
  title: string;
  url: string;
  description: string | null;
  image: string | null;
  author: string | null;
  score: number;
  comments: number;
  publishedAt: string | null;
  tags: string[];
};
