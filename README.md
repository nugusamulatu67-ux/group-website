# Campus Collective

A private, responsive academic workspace for a college study group. Campus Collective keeps semester subjects, shared materials, announcements, team profiles, and assignment projects in one place.

Built with Next.js, TypeScript, Drizzle ORM, and libSQL/SQLite. It runs locally with a file database and is ready for persistent serverless storage through Turso on Vercel.

Repository: [nugusamulatu67-ux/group-website](https://github.com/nugusamulatu67-ux/group-website)

## Features

- **Private member access** with permanent-member quick login, registration-number fallback, and secure session cookies.
- **Persistent light and dark themes** with an accessible toggle and system-theme defaults.
- **Profile pictures** with browser-side resizing, validated uploads, and Turso-backed persistence.
- **Forced password changes** for seeded accounts and admin-reset passwords.
- **Admin-managed team** with member creation, editing, removal, roles, GitHub, and Telegram profiles.
- **Five academic years** with two semesters each.
- **Subject workspaces** containing related materials and projects.
- **Shared study library** for links, references, and note-only resources.
- **Announcements** with categories, subject labels, pinning, editing, and deletion.
- **Project board** with Planning, In progress, Review, and Completed columns.
- **Project tracking** with leads, assigned teammates, deadlines, progress, and milestones.
- **Workspace search** across subjects, materials, announcements, projects, and members.
- **Responsive application shell** with desktop sidebar, mobile menu, bottom navigation, and a labeled logout action.
- **Motion-aware interface** with staggered entrances, floating panels, hover feedback, and reduced-motion support.
- **Role-based permissions** for administrators, project teams, and content authors.
- **Restricted member access** for temporary teammates, limited to admin-selected subjects with a read-only workspace.
- **Quick polls** for group decisions, with live vote bars, close/reopen and per-member vote changes.
- **Video hub** with searchable study and coding YouTube topics, plus inline YouTube playback for video links shared as materials.
- **Customizable overview** so each member can show, hide and reorder their dashboard widgets.
- **Telegram mirror** that posts new announcements to a channel when `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are configured.
- **Tech news** page that aggregates headlines from the free Hacker News and Dev.to APIs (no key required), with search and source filters.

## Seeded academic data

The seed script creates the following five members. Nugusa Mulatu is the group administrator.

| Member | Registration number | Role |
| --- | --- | --- |
| Melkamu Endriyas | 1445/17 | Member |
| Nugusa Mulatu | 1729/17 | Admin |
| Selam Jima | 1948/17 | Member |
| Sena Tesfaye | 1974/17 | Member |
| Sifen Abi | 2001/17 | Member |

It also creates six subjects for **Year 3, Semester 1**:

| Code | Subject |
| --- | --- |
| WDP 301 | Web Design and Programming |
| MAA 302 | Microprocessor and Assembly |
| FSS 303 | Fundamental of Software Security |
| ADB 304 | Advanced Database |
| TAP 305 | Tools and Practices |
| RE 306 | Requirement Engineering |

Every seeded account receives the password configured in `SEED_PASSWORD` and must change it after the first login. Share that temporary password privately; do not commit it to Git.

The seed operation is idempotent. Existing members, subjects, and the welcome announcement are not overwritten.

## Tech stack

- Next.js 16 App Router
- React 19
- TypeScript
- Drizzle ORM and drizzle-kit
- libSQL client with SQLite-compatible storage
- Zod validation
- Node.js cryptography with scrypt password hashes and HMAC-signed sessions
- Local variable fonts from Fontsource
- Lucide icons

## Requirements

- Node.js 20.9 or newer
- npm
- A Turso database for persistent production deployment

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your local environment file:

   ```bash
   cp .env.example .env.local
   ```

3. Update `.env.local`:

   ```env
   DATABASE_URL=file:local.db
   DATABASE_TOKEN=
   SESSION_SECRET=replace-with-at-least-32-random-characters
   SEED_PASSWORD=replace-with-a-strong-temporary-password
   ```

   `SESSION_SECRET` must contain at least 32 characters. `SEED_PASSWORD` must contain at least 8 characters; use a longer, unique password in practice.

4. Create the database schema:

   ```bash
   npm run db:push
   ```

5. Seed the team, subjects, and welcome announcement:

   ```bash
   npm run db:seed
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000).

Choose **Nugusa Mulatu** on the sign-in page and enter the temporary password you configured, or use **Use a registration number instead** and sign in with `1729/17` or `RU 1729/17`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | libSQL connection URL or `file:local.db` for local development |
| `DATABASE_TOKEN` | Turso only | Authentication token for the Turso database |
| `SESSION_SECRET` | Yes | Secret used to sign session cookies; minimum 32 characters |
| `SEED_PASSWORD` | Seeding only | Shared temporary password for newly seeded members |
| `TELEGRAM_BOT_TOKEN` | Optional | Telegram bot token; enables mirroring new announcements to a channel |
| `TELEGRAM_CHAT_ID` | Optional | Telegram channel/chat ID that receives announcement posts |

The Vercel Turso Marketplace integration supplies `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`; the application and Drizzle configuration accept those names automatically.

Never commit `.env.local`, database files, tokens, or real passwords.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm start` | Start the production server |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm run check` | Run type checking and a production build |
| `npm run db:push` | Apply the Drizzle schema to the configured database |
| `npm run db:seed` | Seed the initial members, subjects, and announcement |

## Deploy to Vercel with Turso

Vercel's filesystem is ephemeral, so `file:local.db` is suitable only for local development. Use Turso for shared, persistent production data.

### Option A: Vercel Marketplace (recommended)

1. Import `nugusamulatu67-ux/group-website` into Vercel as a Next.js project.
2. Open the project's **Storage** tab, create a **Turso Cloud** libSQL database, and connect it to the project.
3. Select the production and preview environments when connecting the database.
4. The integration adds `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`; this project maps them automatically.
5. Add a unique `SESSION_SECRET` of at least 32 characters and a strong `SEED_PASSWORD` of at least 8 characters in **Settings → Environment Variables**.
6. Link the repository and initialize the production database:

   ```bash
   npx vercel link
   npx vercel env run --environment=production -- npm run db:push
   npx vercel env run --environment=production -- npm run db:seed
   ```

   For an existing production database, run `db:push` before deploying code that uses the restricted-access or profile-picture fields. These migrations are additive: existing members receive `full` access and a blank avatar, preserving their current workspace behavior.

7. Deploy from the Vercel dashboard or push to `main` when Git auto-deployments are enabled.

### Option B: Manual Turso credentials

1. Create a libSQL database in Turso Cloud and retrieve its URL and authentication token.
2. Configure the same production database locally, or run the schema commands from a trusted machine:

   ```env
   DATABASE_URL=libsql://your-database.turso.io
   DATABASE_TOKEN=your-turso-token
   SESSION_SECRET=your-long-random-session-secret
   SEED_PASSWORD=your-strong-temporary-password
   ```

3. Apply the schema and seed data:

   ```bash
   npm run db:push
   npm run db:seed
   ```

4. Add `DATABASE_URL`, `DATABASE_TOKEN`, `SESSION_SECRET`, and `SEED_PASSWORD` in the Vercel project settings, then deploy.

Use a unique `SESSION_SECRET` for production. Rotate it if it is ever exposed; rotation invalidates existing sessions.

## Permissions

- **Administrators** can manage members, roles, subjects, and any material or announcement.
- **Full members** retain access to the whole workspace, including general announcements and unassigned content.
- **Restricted members** are intended for temporary teammates. They have read-only access to only the subjects an administrator selects for them. They cannot see general/unassigned content, the team directory, member search, workspace-wide counts, or content outside their grants.
- Restricted access is enforced on the server for pages, search results, metadata, and direct API requests. Grant changes and revocations take effect on the member's next request, including existing sessions.
- **Members** can share materials and announcements, and manage the items they authored.
- **Project leads, assigned teammates, and administrators** can update projects and milestones.
- Administrators cannot remove their own account or remove their own admin access.
- The workspace always retains at least one administrator.
- Member social profiles are managed by administrators; every member can change their own password and upload or remove their own profile picture.

### Managing temporary access

In **Team members**, add or edit a member and choose **Restricted access** under **Workspace access**. Select one or more allowed subjects; leaving every subject unchecked gives the account no workspace content access. Restricted accounts cannot create, edit, or delete materials, announcements, projects, or milestones. Change the member back to **Full access** or remove the account when the temporary assignment ends.

## Security

- Passwords are salted and hashed with scrypt.
- Sessions use HMAC-SHA256 signatures and HTTP-only, SameSite cookies.
- Production cookies are secure.
- Mutation endpoints enforce same-origin requests.
- Request bodies are parsed as JSON and validated with Zod.
- Material URLs accept only HTTP or HTTPS.
- Profile pictures accept only JPG, PNG, or WebP, are size-limited, checked by file signature, and served with `nosniff`.
- Avatar image bytes stay in the database; clients receive only authenticated, versioned image URLs.
- Server errors return safe client-facing messages instead of internal details.
- Role and ownership checks are enforced on the server, not only in the interface.

## Project structure

```text
src/
  app/
    (app)/                 Authenticated application pages
    api/                   Route handlers for authentication and resources
    login/                 Sign-in experience
    globals.css            Responsive design system and animations
    layout.tsx             Root metadata, fonts, and global styles
  components/
    announcements/         Announcement forms and views
    materials/             Material forms and library views
    projects/              Project board, forms, details, and milestones
    subjects/              Subject cards, forms, and management
    team/                  Team directory and member management
    ui/                    Shared brand, avatar, modal, and empty-state UI
    AppShell.tsx           Desktop and mobile application navigation
    AvatarForm.tsx         Self-service profile-picture controls
    LoginForm.tsx          Member-first authentication form
    ProfileForms.tsx       Password and social-profile forms
    ThemeToggle.tsx        Persistent light/dark theme control
  db/
    index.ts               libSQL/Drizzle connection
    schema.ts              Database tables and relationships
  lib/
    access.ts               Server-side subject visibility and access validation
    api.ts                 API errors, validation helpers, and authorization
    auth.ts                Password authentication and signed sessions
    avatars.ts             Versioned avatar URL helper
    avatar-data.ts         Server-side image validation
    format.ts              Formatting and status helpers
    member-summary.ts      Safe member summary mapping
    permanent-members.ts   Fixed permanent-member directory
    password.ts            scrypt password hashing and verification
    permissions.ts         Shared full/restricted access predicates
    projects.ts            Project queries and permission helpers
    types.ts               Shared application types
    validation.ts          Zod schemas and social URL normalization
scripts/
  seed.ts                  Idempotent academic seed data
drizzle.config.ts         Drizzle database configuration
.env.example              Environment variable template
```

## Validation

Before deploying, run:

```bash
npm run check
npm audit --omit=dev
```

For a dependency security check that includes development tools, run `npm audit`.

## Troubleshooting

- **`SESSION_SECRET must be at least 32 characters`**: replace the placeholder with a long random value.
- **`Set SEED_PASSWORD before seeding`**: add a temporary password of at least 8 characters to `.env.local`.
- **Login fails after changing `SESSION_SECRET`**: existing sessions are invalidated; sign in again.
- **Seed does not reset an existing password**: the seed script intentionally does not overwrite existing members. Use the admin member editor to set a new temporary password.
- **Production data disappears**: confirm `DATABASE_URL` points to Turso rather than `file:local.db`.
