<div align="center">

<img src="public/images/banner.svg" alt="Campus Collective" width="100%">

# Campus Collective

**A shared academic workspace for your college group — subjects, materials, announcements, projects, polls, a video hub and live tech news, all in one calm, modern space.**

<p>
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=111" alt="Drizzle">
  <img src="https://img.shields.io/badge/Turso-000000?logo=turso&logoColor=white" alt="Turso">
  <img src="https://img.shields.io/badge/Framer%20Motion-0055FF?logo=framer&logoColor=white" alt="Framer Motion">
  <img src="https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&logoColor=white" alt="Vercel">
</p>

</div>

---

## ✨ Why Campus Collective

Built for a 3rd-year software engineering group that was tired of chasing messages across chats. Campus Collective keeps everything the team needs in one place — with a warm, modern UI, subtle motion and a non-neon palette that stays calm during long study sessions.

<div align="center">
  <img src="public/images/screenshots/login.png" alt="Login page" width="49%">
  <img src="public/images/screenshots/dashboard.png" alt="Dashboard overview" width="49%">
</div>

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center"><img src="public/images/screenshots/subjects.png" alt="Subjects"><br><b>Subjects by year &amp; semester</b></td>
    <td align="center"><img src="public/images/screenshots/materials.png" alt="Materials"><br><b>Study materials &amp; inline video</b></td>
  </tr>
  <tr>
    <td align="center"><img src="public/images/screenshots/announcements.png" alt="Announcements"><br><b>Announcements</b></td>
    <td align="center"><img src="public/images/screenshots/projects.png" alt="Projects"><br><b>Project board &amp; milestones</b></td>
  </tr>
  <tr>
    <td align="center"><img src="public/images/screenshots/polls.png" alt="Polls"><br><b>Quick polls &amp; live results</b></td>
    <td align="center"><img src="public/images/screenshots/videos.png" alt="Video hub"><br><b>Study &amp; coding video hub</b></td>
  </tr>
  <tr>
    <td align="center"><img src="public/images/screenshots/news.png" alt="Tech news"><br><b>Live tech news</b></td>
    <td align="center"><img src="public/images/screenshots/team.png" alt="Team"><br><b>Team &amp; access control</b></td>
  </tr>
</table>

---

## 🚀 Features

- **Subjects by year & semester** with per-subject material and project counts.
- **Study materials** — notes and links, with **inline YouTube playback** for video links.
- **Announcements** with pinning, categories and an optional **Telegram channel mirror**.
- **Project board** with statuses, progress, leads, members and **milestones**.
- **Quick polls** — create, vote, change your vote, close/reopen, with live vote bars.
- **Video hub** — searchable, filterable **Study** and **Coding** YouTube topics.
- **Tech news** — live headlines from the free **Hacker News** and **Dev.to** APIs (no key).
- **Customizable dashboard** — each member can show, hide and reorder widgets; saved per member.
- **Member profiles & avatars** — profile pictures also appear on the login page.
- **Roles & access** — admins, full members and **restricted (read-only)** members scoped to selected subjects.
- **Modern UI** — Framer Motion transitions, staggered reveals, gradient accents, glass and soft shadows (reduced-motion friendly).
- **Responsive** — collapsible sidebar/drawer, mobile bottom navigation and adaptive grids.

---

## 🧱 Tech Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 |
| Language | TypeScript |
| Styling | Custom CSS design system (CSS variables, light/dark themes) |
| Motion | Framer Motion |
| Database | Turso (libSQL) via Drizzle ORM |
| Auth | Signed, httpOnly session cookies (HMAC) |
| Media | Local avatar storage in the database |
| Integrations | Telegram Bot API, Hacker News API, Dev.to API, YouTube |
| Hosting | Vercel |

---

## 🏁 Getting Started

### Prerequisites
- Node.js 20+
- A Turso database (or local SQLite for development)

### Setup
```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local   # then fill in the values

# 3. Create the schema
npm run db:push

# 4. (Optional) Seed the first members and subjects
npm run db:seed

# 5. Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts
| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm run db:push` | Apply the Drizzle schema |
| `npm run db:seed` | Seed members and subjects |

---

## 🔐 Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | libSQL connection URL (or `file:local.db` locally) |
| `DATABASE_TOKEN` | Turso only | Turso authentication token |
| `SESSION_SECRET` | Yes | Secret used to sign session cookies (min 32 chars) |
| `SEED_PASSWORD` | Seeding only | Shared temporary password for seeded members |
| `TELEGRAM_BOT_TOKEN` | Optional | Enables mirroring new announcements to a channel |
| `TELEGRAM_CHAT_ID` | Optional | Telegram channel/chat ID that receives posts |

> The app also accepts `TURSO_DATABASE_URL` / `TURSO_AUTH_TOKEN` as aliases.

---

## 📁 Project Structure

```
src/
  app/
    (app)/            # Protected workspace (dashboard, subjects, materials, projects, polls, videos, news, team, profile)
    api/              # Route handlers (auth, materials, projects, polls, announcements, members, dashboard)
    login/            # Sign-in page
  components/         # UI + feature components (dashboard, polls, videos, news, materials, projects, subjects)
  db/                 # Drizzle schema + client
  lib/                # Auth, access control, validation, telegram, youtube, news, polls, format
public/
  images/             # Banner + screenshots
```

---

## ☁️ Deployment

1. Push to GitHub.
2. Import the repository into **Vercel** (auto-deploys on every push to `main`).
3. Add the environment variables above in **Vercel → Settings → Environment Variables**.
4. Run the schema once against production:
   ```bash
   npx vercel env run --environment=production -- npm run db:push
   ```
5. Optional: add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` to enable the Telegram mirror.

---

<div align="center">
  <sub>Built with care for the 3rd Software Engineering Students Group · Section 2 · Group Hub</sub>
</div>