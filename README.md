# Oltoy — Setup Guide (Phase by Phase)

## Phase 1: Finish Supabase setup

In your Supabase project → **SQL Editor** → New query → paste and run this
(creates the messages table and lets signed-in users read/write both tables):

```sql
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  sender_email text,
  content text not null,
  created_at timestamp default now()
);

alter table videos enable row level security;
alter table messages enable row level security;

create policy "Authenticated can read videos" on videos
  for select using (auth.role() = 'authenticated');
create policy "Authenticated can insert videos" on videos
  for insert with check (auth.role() = 'authenticated');

create policy "Authenticated can read messages" on messages
  for select using (auth.role() = 'authenticated');
create policy "Authenticated can insert messages" on messages
  for insert with check (auth.role() = 'authenticated');
```

Then go to **Database → Replication** and turn on realtime for the `messages` table
(toggle it on) — this is what makes chat update live.

## Phase 2: Run it on your computer

1. Install [Node.js](https://nodejs.org) if you don't have it (LTS version).
2. Open this folder in VS Code.
3. Open a terminal in VS Code (`Terminal → New Terminal`) and run:
   ```
   npm install
   ```
4. Copy `.env.local.example` to a new file named `.env.local`, and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` — from Supabase → Project Settings → API
   - `GROQ_API_KEY` — free key from https://console.groq.com (sign up, create an API key). You can skip this at first; Olympas will just say it's not connected yet until you add it.
5. Run:
   ```
   npm run dev
   ```
6. Open http://localhost:3000 — sign up with any email/password, try uploading a video, chatting, and talking to Olympas.

## Phase 3: Put it on GitHub

In the VS Code terminal, from this folder:
```
git init
git add .
git commit -m "Oltoy first version"
```
Then create a new empty repository on github.com (no README, no .gitignore — just empty),
copy the commands GitHub shows you under "…or push an existing repository from the command line", and run them.

**Important:** make sure `.env.local` is NOT pushed — it's already excluded via `.gitignore`. Never put real keys in a public repo.

## Phase 4: Deploy for free on Vercel

1. Go to vercel.com/new (the screen you already saw) → Import your new GitHub repo.
2. Before clicking Deploy, expand **Environment Variables** and add the same three values from your `.env.local`.
3. Click **Deploy**. In under a minute you'll get a live `oltoy.vercel.app`-style URL.

That's a real, working app: real accounts, real video upload, real live chat, real AI page.
