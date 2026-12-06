import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const members = sqliteTable("members", {
  id: text("id").primaryKey(),
  fullName: text("full_name").notNull(),
  registrationNumber: text("registration_number").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["admin", "member"] }).notNull().default("member"),
  accessLevel: text("access_level", { enum: ["full", "restricted"] }).notNull().default("full"),
  github: text("github"),
  telegram: text("telegram"),
  avatarData: text("avatar_data"),
  avatarUpdatedAt: text("avatar_updated_at"),
  mustChangePassword: integer("must_change_password", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull(),
});

export const subjects = sqliteTable("subjects", {
  id: text("id").primaryKey(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  year: integer("year").notNull(),
  semester: integer("semester").notNull(),
  description: text("description"),
  color: text("color").notNull().default("sage"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  uniqueIndex("subjects_year_semester_code_idx").on(table.year, table.semester, table.code),
]);

export const memberAllowedSubjects = sqliteTable("member_allowed_subjects", {
  memberId: text("member_id").notNull().references(() => members.id, { onDelete: "cascade" }),
  subjectId: text("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
}, (table) => [primaryKey({ columns: [table.memberId, table.subjectId] })]);

export const materials = sqliteTable("materials", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  url: text("url"),
  subjectId: text("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  authorId: text("author_id").references(() => members.id, { onDelete: "set null" }),
  createdAt: text("created_at").notNull(),
}, (table) => [index("materials_subject_idx").on(table.subjectId)]);

export const announcements = sqliteTable("announcements", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  category: text("category", { enum: ["general", "deadline", "reminder"] }).notNull().default("general"),
  subjectId: text("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  authorId: text("author_id").references(() => members.id, { onDelete: "set null" }),
  pinned: integer("pinned", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
}, (table) => [index("announcements_subject_idx").on(table.subjectId)]);

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  subjectId: text("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  leadId: text("lead_id").references(() => members.id, { onDelete: "set null" }),
  status: text("status", { enum: ["planning", "in_progress", "review", "completed"] }).notNull().default("planning"),
  progress: integer("progress").notNull().default(0),
  dueDate: text("due_date"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [index("projects_subject_idx").on(table.subjectId)]);

export const projectMembers = sqliteTable("project_members", {
  projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  memberId: text("member_id").notNull().references(() => members.id, { onDelete: "cascade" }),
}, (table) => [primaryKey({ columns: [table.projectId, table.memberId] })]);

export const milestones = sqliteTable("milestones", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  completed: integer("completed", { mode: "boolean" }).notNull().default(false),
  dueDate: text("due_date"),
  createdAt: text("created_at").notNull(),
}, (table) => [index("milestones_project_idx").on(table.projectId)]);

export const polls = sqliteTable("polls", {
  id: text("id").primaryKey(),
  question: text("question").notNull(),
  subjectId: text("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  authorId: text("author_id").references(() => members.id, { onDelete: "set null" }),
  closed: integer("closed", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
}, (table) => [index("polls_subject_idx").on(table.subjectId)]);

export const pollOptions = sqliteTable("poll_options", {
  id: text("id").primaryKey(),
  pollId: text("poll_id").notNull().references(() => polls.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  position: integer("position").notNull().default(0),
}, (table) => [index("poll_options_poll_idx").on(table.pollId)]);

export const pollVotes = sqliteTable("poll_votes", {
  pollId: text("poll_id").notNull().references(() => polls.id, { onDelete: "cascade" }),
  optionId: text("option_id").notNull().references(() => pollOptions.id, { onDelete: "cascade" }),
  memberId: text("member_id").notNull().references(() => members.id, { onDelete: "cascade" }),
  createdAt: text("created_at").notNull(),
}, (table) => [primaryKey({ columns: [table.pollId, table.memberId] })]);

export const memberDashboardPrefs = sqliteTable("member_dashboard_prefs", {
  memberId: text("member_id").primaryKey().references(() => members.id, { onDelete: "cascade" }),
  data: text("data").notNull(),
});
