# PEUSA Case Management Dashboard

Single-user web dashboard for managing psychiatric IME/QME cases for Psychiatric Evaluations USA.

## Tech Stack
- React + TypeScript + Vite
- Tailwind CSS
- Supabase (Postgres + Auth)
- Lucide React icons

## Quick Start

```bash
cd peusa-dashboard
cp .env.example .env        # Fill in your Supabase keys
npm install
npm run dev                 # Opens at http://localhost:5173
```

## Environment Variables

Create `.env` in the project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

**Without Supabase keys:** The dashboard runs fully with built-in seed data (5 sample cases). Just run `npm run dev` — no config needed to preview.

## Supabase Setup

1. Create a free project at https://supabase.com
2. Copy URL and anon key to `.env`
3. Run the schema SQL in the Supabase SQL Editor:

```sql
create table cases (
  id uuid primary key default gen_random_uuid(),
  claimant_name text not null,
  claimant_dob date,
  claim_number text,
  attorney text,
  insurance_carrier text,
  employer text,
  date_received date,
  due_date date,
  assigned_provider text,
  status text default 'Received',
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table documents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references cases(id) on delete cascade,
  file_name text,
  file_url text,
  doc_type text,
  uploaded_at timestamptz default now()
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references cases(id) on delete cascade,
  report_type text,
  status text default 'Pending',
  due_date date,
  delivered_at timestamptz,
  content_draft text,
  content_final text
);

create table billing (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references cases(id) on delete cascade,
  invoice_number text,
  invoice_date date,
  amount numeric(10,2),
  status text default 'Unpaid',
  paid_at timestamptz,
  payment_method text
);

create table activity_log (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references cases(id) on delete cascade,
  event_type text,
  event_data jsonb,
  created_at timestamptz default now()
);
```

## Features — Phase 1 (Built)

| Module | Status |
|--------|--------|
| Case Pipeline (list view, urgency color-coding, filters) | ✅ |
| Case Detail (claimant info, status timeline, notes, QA panel placeholder) | ✅ |
| Report Tracker (tabs: Overdue / Due This Week / In Progress / Delivered) | ✅ |
| Billing & Collections (invoice table, aging, running totals) | ✅ |
| Activity Log (timeline feed) | ✅ |
| Notifications Panel (unread count, mark read) | ✅ |

## Phase 2 (To Build)

- [ ] QA Agent: Claude API integration for report completeness + CA WC compliance check
- [ ] Zoom → Transcription pipeline (Whisper API → report draft)
- [ ] New Case form (create cases from dashboard)
- [ ] Supabase Auth (email/password login for Dr. Obi)
- [ ] Real-time updates via Supabase subscriptions
- [ ] PDF/DOCX report export

## Deploy

```bash
npm run build          # Outputs to dist/
# Deploy dist/ to Vercel, Netlify, or any static host
```

## Branding
- Navy: #1B2A4A
- Teal: #00B48C
- Font: Inter (system)
