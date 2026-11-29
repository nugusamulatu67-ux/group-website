import { config } from "dotenv";
import { randomUUID } from "node:crypto";
import { createClient } from "@libsql/client";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { hashPassword } from "../src/lib/password";
import * as schema from "../src/db/schema";

if (!process.env.TURSO_DATABASE_URL) config({ path: ".env.local" });

const password = process.env.SEED_PASSWORD;
if (!password || password.length < 8) throw new Error("Set SEED_PASSWORD to at least 8 characters before seeding.");

const db = drizzle(createClient({
  url: process.env.TURSO_DATABASE_URL ?? process.env.DATABASE_URL ?? "file:local.db",
  authToken: process.env.TURSO_AUTH_TOKEN ?? process.env.DATABASE_TOKEN,
}), { schema });

const team = [
  { fullName: "Melkamu Endriyas", registrationNumber: "1445/17", role: "member" as const },
  { fullName: "Nugusa Mulatu", registrationNumber: "1729/17", role: "admin" as const },
  { fullName: "Selam Jima", registrationNumber: "1948/17", role: "member" as const },
  { fullName: "Sena Tesfaye", registrationNumber: "1974/17", role: "member" as const },
  { fullName: "Sifen Abi", registrationNumber: "2001/17", role: "member" as const },
];

const subjects = [
  { code: "WDP 301", name: "Web Design and Programming", description: "Building thoughtful, accessible experiences for the web.", color: "sage" },
  { code: "MAA 302", name: "Microprocessor and Assembly", description: "Computer architecture, assembly language and low-level systems.", color: "orange" },
  { code: "FSS 303", name: "Fundamental of Software Security", description: "Security principles, threats and defensive development.", color: "blue" },
  { code: "ADB 304", name: "Advanced Database", description: "Data modeling, relational systems and database architecture.", color: "purple" },
  { code: "TAP 305", name: "Tools and Practices", description: "Modern development workflows, tooling and collaboration.", color: "rose" },
  { code: "RE 306", name: "Requirement Engineering", description: "Discovering, documenting and validating software requirements.", color: "sage" },
];

const now = new Date().toISOString();
const passwordHash = hashPassword(password);

for (const member of team) {
  await db.insert(schema.members).values({
    id: randomUUID(),
    ...member,
    passwordHash,
    createdAt: now,
  }).onConflictDoNothing({ target: schema.members.registrationNumber });
}

for (const subject of subjects) {
  await db.insert(schema.subjects).values({
    id: randomUUID(),
    ...subject,
    year: 3,
    semester: 1,
    createdAt: now,
  }).onConflictDoNothing({ target: [schema.subjects.year, schema.subjects.semester, schema.subjects.code] });
}

const [admin] = await db.select().from(schema.members).where(eq(schema.members.registrationNumber, "1729/17")).limit(1);
if (admin) {
  await db.insert(schema.announcements).values({
    id: "welcome-announcement",
    title: "A shared space for our best work",
    body: "Welcome to Campus Collective. Keep your subject details up to date, share useful resources, and track every assignment here so nothing gets lost in the group chat.",
    category: "general",
    authorId: admin.id,
    pinned: true,
    createdAt: now,
  }).onConflictDoNothing();
}

console.log(`Seeded ${team.length} members and ${subjects.length} subjects.`);
console.log("Admin: RU 1729/17. Share the temporary password privately.");
