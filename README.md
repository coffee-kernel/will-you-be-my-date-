# Will You Go On A Date With Me? 💜

A fullstack, interactive "ask someone on a date" mini-site — the same idea behind
the viral "IT boyfriend" TikTok trend: a hero question with a "No" button that
runs away, followed by a playful date-planning quiz, a schedule picker, a review
screen, and a confetti-filled success page. Answers are saved through a real
backend API so you can see who said yes and what they picked.

Built with **Next.js 14 (App Router) + TypeScript + Tailwind CSS**, ready to
deploy straight to **Vercel**.

## What's "fullstack" about it

- **Frontend**: `app/page.tsx` — the entire interactive experience (hero, quiz,
  scheduler, review, success), plus hand-rolled confetti and progress dots
  (zero animation libraries needed).
- **Backend**: `app/api/responses/route.ts` — a real API route that validates
  and stores each submission (`POST`), and returns them for the admin view
  (`GET`, protected by a passphrase).
- **Storage**: `lib/store.ts` auto-detects **Vercel KV** (Upstash Redis) if
  connected; otherwise falls back to a local JSON file for development.
- **Bonus**: `lib/ics.ts` generates a downloadable `.ics` calendar file client-side
  from the confirmed date — a nice "Add to Calendar" touch on the success screen.
- **Email notifications**: `lib/email.ts` sends you an email (via your own Gmail
  account, no third-party service needed) every time someone submits the form —
  see setup below.

## Email notifications (get every answer in your Gmail)

Every submission is emailed to you automatically, in addition to being saved.
This uses your own Gmail account as the sender via Gmail's SMTP — no external
email service sign-up required.

**1. Generate a Gmail App Password** (takes ~2 minutes):
1. Go to your [Google Account → Security](https://myaccount.google.com/security).
2. Turn on **2-Step Verification** if it isn't already on (required for App Passwords).
3. Go to **[App Passwords](https://myaccount.google.com/apppasswords)**, pick "Mail" as
   the app, generate one, and copy the 16-character password shown.

**2. Set these environment variables** (locally in `.env.local`, and in Vercel
under **Settings → Environment Variables**):

```
GMAIL_USER=joshuaquintanar17@gmail.com
GMAIL_APP_PASSWORD=<the 16-character App Password from step 1>
NOTIFY_EMAIL=joshuaquintanar17@gmail.com
```

- `GMAIL_USER` is the Gmail account that **sends** the email (needs the App Password).
- `NOTIFY_EMAIL` is the inbox that **receives** it — defaults to `GMAIL_USER` if you
  leave it out, so if you want notifications sent to `joshuaquintanar17@gmail.com`
  and don't mind that same account doing the sending, you only need to set
  `GMAIL_USER` + `GMAIL_APP_PASSWORD`.
- If you'd rather send **from** a different Gmail account **to**
  `joshuaquintanar17@gmail.com` (e.g. so the "From" name isn't your personal
  address), set `GMAIL_USER` to that other account's address/App Password and
  set `NOTIFY_EMAIL=joshuaquintanar17@gmail.com`.

Each email includes the date type, cuisine, dessert, chosen date/time, and any
note — everything that's also visible on `/admin`. If these env vars are missing,
the app still works and still saves to the database — it just skips the email
and logs a warning, so a misconfigured email setup never breaks a submission.

## 1. Personalize it (edit one file)

Open `lib/siteConfig.ts` and update:
- `askerName` / `targetName`
- `heroQuestion`, `heroSubtext`, `noButtonCaptions`
- `quizSteps` — the date-type / cuisine / dessert questions and options (add,
  remove, or reword any of them)
- `theme` — the gradient colors (defaults to a purple → pink gradient)

No other files need to change for basic customization.

## 2. Run it locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`. Submitted answers are saved to `.data/responses.json`
locally (already gitignored).

To view submissions locally, go to `http://localhost:3000/admin` and enter the
`ADMIN_SECRET` you set in `.env.local` (copy `.env.example` to `.env.local` first).

## 3. Deploy to Vercel

1. Push this project to a GitHub/GitLab/Bitbucket repo.
2. In [vercel.com](https://vercel.com), select **Add New → Project** and import
   the repo. Vercel auto-detects Next.js — no config needed.
3. Under **Settings → Environment Variables**, add:
   - `ADMIN_SECRET` — any passphrase, used to view `/admin`.
   - `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `NOTIFY_EMAIL` — see the
     "Email notifications" section above to get every submission emailed to
     `joshuaquintanar17@gmail.com`.
4. (Recommended) For submissions to persist across deployments, go to your
   project's **Storage** tab → **Create Database** → **KV** → **Connect**.
   Vercel injects `KV_REST_API_URL` / `KV_REST_API_TOKEN` automatically —
   `lib/store.ts` detects them with no code changes needed.
5. Deploy. Share the link, and check `/admin` afterward to see the answer(s). 💌

> Without Vercel KV connected, submissions still work but are stored on the
> serverless function's local filesystem, which does **not** persist between
> deployments/cold starts. Connecting KV (free tier is plenty for this) is a
> 2-minute dashboard click and makes storage permanent.

## Project structure

```
app/
  page.tsx              # the interactive experience (frontend)
  admin/page.tsx         # passphrase-protected view of submissions
  api/responses/route.ts # backend API (POST to save, GET to list)
  layout.tsx, globals.css
components/
  ConfettiBurst.tsx      # canvas confetti, no dependencies
  ProgressDots.tsx
lib/
  siteConfig.ts          # <- personalize names/questions/colors here
  store.ts               # storage abstraction (Vercel KV or local file)
  ics.ts                 # .ics calendar file generator
```

Enjoy — and good luck! 🍀
