# EduTherapy: ATU Counselling Service System

A web app for Accra Technical University's Counselling Unit. Students find counsellors, book sessions, message
them privately, take anonymous self-checks, talk to an AI wellbeing assistant ("Ama"), read resources, and join
anonymous community threads. Counsellors manage hours, sessions and private notes. Administrators manage
counsellor accounts, resources and moderation.

**Stack:** Next.js 15 (App Router, Server Actions) · TypeScript · Prisma 6 · PostgreSQL · deployed on Vercel.

**Backend:** the [EduTherapy API](https://github.com/browndove/edutherapy-api) (FastAPI) owns the database schema and
serves messaging (with live delivery). Areas are moving to it one at a time; the rest still run in this app's server
code. Both share one PostgreSQL database and one login (`AUTH_SECRET`).

**Design:** light, calm sage-and-forest palette; frosted-glass cards with large rounded corners; a floating
navigation rail that becomes a pill-shaped bottom bar on phones; Plus Jakarta Sans (served by `next/font`);
an original layered "glass" icon set for navigation and feature tiles (`src/components/GlassIcon.tsx`:
deep-green gradient back layer, frosted translucent front layer, light edge and soft shadow), plus small Lucide
line icons via `react-icons` for inline details; original SVG illustrations and faint botanical watermarks in
`src/components/Illustrations.tsx`. No emoji or stock photos are used. All design values (colours, radius, shadows)
are CSS variables at the top of `src/app/globals.css`, so the look can be adjusted in one place. Pages use a 12-column
bento grid (`.bento`, `.span-4`, `.span-8`, ...) and a shared header card (`src/components/PageHero.tsx`).

> **Database changes** are made in the API project with Alembic migrations, not here. After the API runs a
> migration (`alembic upgrade head`), run `npm run db:pull` in this project so Prisma picks up the change.

---

## Features

| Area | Students | Counsellors | Admin |
|---|---|---|---|
| Accounts | Sign up, or activate an imported account with university email and student ID; log in; change password | Log in with a temporary password, then choose their own | **Import students in bulk from a CSV or spreadsheet paste**; search all accounts; create counsellors (with a generated temporary password); reset passwords; deactivate with confirmation (optionally cancelling a counsellor's upcoming sessions) |
| Booking | See free 1-hour slots for 14 days (full days and days off are marked), book in person/video/phone, cancel up to 24 h before | Weekly hours, profile and **days off**; schedule, board or list; mark completed/no-show; add video link | Filter bookings by time, status, counsellor or student; cancel with confirmation; **download as CSV** (no notes or reasons) |
| Messages | Private chat with any counsellor | Reply to students, or message a student they have had a session with | — |
| Session notes | — | Private notes per session (only the author can read them), corrections marked "edited", and earlier sessions with the same student on one page | — |
| Self-check | Daily mood check-in with a 7-day streak; anonymous PHQ-9 / GAD-7 asked one question at a time, optionally saved | — | — |
| Ama (AI) | Supportive chat with safety guardrails, saved history | — | — |
| Community | Anonymous threads and replies (pseudonym per thread), likes, reports | Reply as "ATU Counsellor"; see and clear "flagged for follow-up" | Reports grouped by post; hide (closes its reports) or dismiss; recent decisions |
| Resources | Browse, search, save | Browse | Library with search and filters; editor with live preview, drafts, editing and reading-time estimate; two-step delete |
| Audit | — | — | Searchable, paged activity log of logins, bookings and admin actions |

**Safety:** messages to Ama, community posts and PHQ-9 item 9 are checked for signs of risk. When triggered, the
user sees crisis contacts and is encouraged to contact a counsellor, and community posts are flagged for counsellors
to follow up. This keyword check supports human follow-up. It does not replace it.

---

## Run it locally

You need **Node.js 20+**, **PostgreSQL 16** (local Docker, or a free [Neon](https://neon.tech) database) and the
[EduTherapy API](https://github.com/browndove/edutherapy-api) running alongside.

1. **Get the code and install**
   ```bash
   npm install
   ```

2. **Create a database.** Either:
   - locally with Docker: `docker run -d --name edutherapy-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=edutherapy -p 5433:5432 postgres:16`
     (then both URLs are `postgresql://postgres:postgres@localhost:5433/edutherapy`), or
   - at [neon.tech](https://neon.tech): create a project and copy the **pooled** and **direct** connection strings.

3. **Set environment variables.** Copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL`: pooled connection string (host contains `-pooler`)
   - `DIRECT_URL`: direct connection string
   - `AUTH_SECRET`: a random string of 32+ characters (`openssl rand -base64 48`)
   - `ANTHROPIC_API_KEY`: optional; Ama shows a notice without it
   - `API_URL` and `NEXT_PUBLIC_API_WS_URL`: where the API runs (defaults: `http://127.0.0.1:8000`, `ws://localhost:8000`)

4. **Create the tables** in the API project (it owns the schema), then load demo data here:
   ```bash
   # in edutherapy-api, with the same DATABASE_URL and AUTH_SECRET
   alembic upgrade head
   uvicorn app.main:app --reload --port 8000

   # back in this project
   npm run db:pull      # read the table structure into Prisma
   npm run db:seed
   ```

5. **Start**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000. Keep the API running: Messages and the unread badges come from it.

**Demo logins** (password `Password123!` for all):
- Admin: `admin@edutherapy.test`
- Counsellors: `efua.counsellor@edutherapy.test`, `kofi.counsellor@edutherapy.test`
- Student: `student@edutherapy.test`

Change or remove these before any real use.

---

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel: **Add New → Project →** import the repo (framework: Next.js; the defaults are fine).
3. Add the same environment variables (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `API_URL`,
   `NEXT_PUBLIC_API_WS_URL`, optional `ANTHROPIC_API_KEY`, `AI_MODEL`, `NEXT_PUBLIC_CRISIS_MESSAGE`). If you created Neon from Vercel's Storage tab and connected it to
   the project, the database variables are added for you. Check the names match `DATABASE_URL` and `DIRECT_URL`.
4. Deploy. The build runs `prisma generate && next build`.
5. Deploy the API (see its README) and run `alembic upgrade head` against the production database to create the
   tables. Then run `npm run db:seed` once from your computer with your `.env` pointing at it, if you want demo data.

---

## Before real students use it

- **Confirm crisis contacts** with the ATU Counselling Unit and set `NEXT_PUBLIC_CRISIS_MESSAGE`.
  The default mentions 112 (Ghana emergency services) and the Counselling Unit.
- **Ethics and data protection:** get institutional approval, publish a privacy notice, and check handling
  against Ghana's Data Protection Act, 2012 (Act 843): consent, purpose, access, retention.
- **Agree a safeguarding process** for flagged posts and Ama risk alerts: who checks, how often, what happens next.
- **Ama's role:** decide with counsellors whether an AI assistant is appropriate, and review the system prompt in
  `src/app/api/chat/route.ts`.
- Replace the demo accounts and change all passwords.

## Not included yet

- Email or SMS notifications and reminders (appointments are visible in the app only)
- Built-in video calling (counsellors paste a meeting link, e.g. Google Meet)
- Password reset by email (an administrator can reset a password and share the temporary one)
- Real-time messaging over websockets (messages refresh every 5 seconds)
- Analytics/reporting beyond the dashboard counts and activity log

## Project structure

```
prisma/schema.prisma     Data model (users, appointments, messages, notes, screenings, resources, chat, community)
prisma/seed.ts           Demo data
src/middleware.ts        Redirects logged-out users away from private pages
src/lib/                 Auth/session, slot rules, screening scoring, crisis check, pseudonyms, formatting
src/actions/             Server actions (all writes; each checks the user's role)
src/app/api/chat/        Ama AI endpoint
src/app/(app)/           Pages: dashboard, counsellors, book, appointments, availability,
                         messages, chat (Ama), community, resources, screening, admin/*
src/components/          Top bar, icon rail, chat UI, shared bits
```

## Key rules (useful for the project report)

- Slots are 1 hour, inside the counsellor's weekly hours, bookable from 1 hour to 14 days ahead.
- Double booking is prevented by a serializable database transaction (no two sessions for the same counsellor,
  or the same student, at the same time).
- Students can cancel online until 24 hours before a session.
- Passwords are hashed with bcrypt. Sessions are signed JWTs in an HTTP-only cookie (7 days).
- Every server action checks the user's role. Session notes are queried only for their author.
- Time zone: Africa/Accra (UTC+0, no daylight saving).
- Changing or resetting a password signs out that account's other logins; deactivating an account signs it out straight away.
- Counsellors can only message students who have booked them. Days off block new bookings (checked on the server too).
- Admin CSV exports leave out booking reasons and session notes, and neutralise spreadsheet formulas.
- PHQ-9 (Kroenke et al., 2001) and GAD-7 (Spitzer et al., 2006) are public-domain screening tools, not diagnoses.

### Liquid glass and the schedule

- **Liquid glass** lives in `src/app/globals.css` (search for "Liquid glass"). Add the `liquid` class to any element for frosted glass with a highlight and a hover sheen, or `liquid-dark` for the dark forest version used on active items.
- **Refraction** (content bending at the glass edges) uses the SVG filter `#lg-refract` in `src/components/GlassIcon.tsx`. It only works in Chromium browsers (Chrome, Edge, Android), so a small script in `src/app/layout.tsx` turns it on there. Safari and Firefox keep the frosted glass, browsers without blur get a solid fill, and devices set to reduce transparency get solid panels.

### Importing students

Admins add students in bulk from **Users & counsellors, then Import students**:

1. Upload a CSV (or paste columns from Excel or Google Sheets). Headings can be in any order: full name (or first
   name and surname), email, and student ID. Names in capitals are tidied. Up to 10,000 rows per file.
2. Every row is checked before anything is saved: missing or invalid emails, repeated emails or IDs in the file, and
   students who already have an account. Rows to fix can be downloaded as a CSV.
3. Accounts are created in batches of 500 with a progress bar, and a report CSV lists every row's result.

Imported students start **not activated** (no password). Each student activates on the sign-up page with their
university email and student ID, and picks their own password, so no passwords are ever shared. The page gives you a
ready-made announcement to post. An admin can also set a temporary password for any student from the Users page.

Note: like sign-up itself, activation doesn't verify email ownership yet. Adding an emailed confirmation link is the
natural next step once the university provides an email service.

### Logo

The logo is an open book with a sprout growing from its spine (learning and growth). It's drawn in
`src/components/Logo.tsx`, the browser tab icon is `src/app/icon.svg`, and the home-screen icon is `src/app/apple-icon.png`.
Two other designs are included: change `LOGO_STYLE` in `Logo.tsx` to `"heart"` (a heart made of two leaves) or
`"bubble"` (a speech bubble holding a leaf). If you switch, also update `icon.svg` and `apple-icon.png` to match.

### Role colours

Each role has its own colour so people always know which side of the app they're on: students keep sage green,
counsellors get warm brown and blush, and administrators get charcoal and stone with an orange accent. The class
`theme-student`, `theme-counsellor` or `theme-admin` is set on `.app` in `src/app/(app)/layout.tsx`, and the colours
are the `.theme-*` blocks at the end of `src/app/globals.css`.

### Accessibility

- A "Skip to content" link appears on the first Tab press, and every link and button shows a focus ring.
- Text colours meet WCAG AA contrast (4.5:1) on the app's backgrounds; devices set to higher contrast get darker text and borders.
- Animations and transitions switch off when the device asks for reduced motion.
- **Schedule view** (`/appointments`, the default) shows a week strip, a timeline for the chosen day and a month calendar. Open a specific day with `?day=YYYY-MM-DD`. The board view (counsellors) and the list view are still available from the toggle.
