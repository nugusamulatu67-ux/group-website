import { z } from "zod";

const httpUrl = z.string().refine((value) => {
  if (!value) return true;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}, "Enter a valid http or https URL.");
const socialHandle = z.string().trim().max(80).refine((value) => !value || /^@?[a-zA-Z0-9_.-]+$/.test(value.replace(/^https?:\/\/(www\.)?(github\.com|t\.me)\//, "")), "Use a username or profile URL.");

export const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(40),
  password: z.string().min(1).max(128),
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8, "Use at least 8 characters.").max(128),
});

export const avatarSchema = z.object({
  dataUrl: z.string().min(40).max(700_000, "Choose a smaller profile picture."),
});

export const memberSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  registrationNumber: z.string().trim().regex(/^(?:RU\s*)?\d{3,5}\/\d{1,2}$/i, "Use a registration number like 2010/17."),
  github: socialHandle.optional().or(z.literal("")),
  telegram: socialHandle.optional().or(z.literal("")),
  role: z.enum(["admin", "member"]).optional(),
  accessLevel: z.enum(["full", "restricted"]).optional(),
  allowedSubjectIds: z.array(z.string().trim().min(1).max(80)).max(100).optional(),
  password: z.string().min(8, "Use at least 8 characters for the temporary password.").max(128).optional(),
});

export const subjectSchema = z.object({
  name: z.string().trim().min(2).max(100),
  code: z.string().trim().min(2).max(16).regex(/^[a-zA-Z0-9 &-]+$/, "Use letters, numbers, spaces or hyphens."),
  year: z.coerce.number().int().min(1).max(5),
  semester: z.coerce.number().int().min(1).max(2),
  description: z.string().trim().max(500).optional(),
  color: z.enum(["sage", "orange", "blue", "purple", "rose"]).optional(),
});

export const materialSchema = z.object({
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().max(2000).optional(),
  url: z.union([httpUrl, z.literal("")]).optional(),
  subjectId: z.string().trim().max(80).optional(),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(2).max(140),
  body: z.string().trim().min(2).max(4000),
  category: z.enum(["general", "deadline", "reminder"]).default("general"),
  subjectId: z.string().trim().max(80).optional(),
  pinned: z.coerce.boolean().optional(),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().min(2).max(3000),
  subjectId: z.string().trim().max(80).optional(),
  leadId: z.string().trim().max(80).optional(),
  status: z.enum(["planning", "in_progress", "review", "completed"]).optional(),
  progress: z.coerce.number().int().min(0).max(100).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  memberIds: z.array(z.string().trim().max(80)).max(50).optional(),
});

export const milestoneSchema = z.object({
  title: z.string().trim().min(2, "Use at least 2 characters.").max(160),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
});

export const pollSchema = z.object({
  question: z.string().trim().min(3, "Ask a clear question.").max(180),
  subjectId: z.string().trim().max(80).optional(),
  options: z.array(z.string().trim().min(1, "Each option needs text.").max(120))
    .min(2, "Add at least two options.")
    .max(8, "Keep polls to eight options or fewer."),
});

export const pollVoteSchema = z.object({
  optionId: z.string().trim().min(1).max(80),
});

export const dashboardWidgetsSchema = z.object({
  order: z.array(z.string().trim().min(1).max(40)).max(20),
  hidden: z.array(z.string().trim().min(1).max(40)).max(20),
});

export function socialUrl(value: string, platform: "github" | "telegram") {
  if (!value) return null;
  if (/^https?:\/\//.test(value)) return value;
  const handle = value.replace(/^@/, "");
  return platform === "github" ? `https://github.com/${handle}` : `https://t.me/${handle}`;
}
