// Apply PEUSA schema via Supabase REST API using service role key
// Uses fetch to POST individual CREATE statements via a bootstrap RPC

const SUPABASE_URL = 'https://vpwtbgippgglgwojzolx.supabase.co'
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwd3RiZ2lwcGdnbGd3b2p6b2x4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4Mjg0OTg1MiwiZXhwIjoyMDk4NDI1ODUyfQ.Z0LiIc_UQiUVbDRgiEUj_81FVGllepN6sTnMTv5YwoA'

const headers = {
  'apikey': SERVICE_KEY,
  'Authorization': `Bearer ${SERVICE_KEY}`,
  'Content-Type': 'application/json'
}

// Step 1: Create a SQL executor function via the pg.query endpoint
async function runSQL(sql) {
  const res = await fetch(`${SUPABASE_URL}/pg/query`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query: sql })
  })
  const text = await res.text()
  return { status: res.status, body: text }
}

// Tables to create one by one
const statements = [
`create table if not exists cases (
  id uuid primary key default gen_random_uuid(),
  claimant_name text not null,
  claimant_dob date,
  claim_number text unique,
  attorney text,
  insurance_carrier text,
  employer text,
  date_received date default current_date,
  due_date date,
  assigned_provider text,
  status text not null default 'received' check (status in ('received','validated','assigned','in_review','qa_pending','qa_passed','delivered','billed','closed')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
)`,
`create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references cases(id) on delete cascade,
  file_name text not null,
  file_url text,
  doc_type text,
  uploaded_at timestamptz default now()
)`,
`create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references cases(id) on delete cascade,
  report_type text default 'initial' check (report_type in ('initial','supplemental')),
  status text default 'pending' check (status in ('pending','in_progress','qa_pending','qa_passed','delivered')),
  due_date date,
  delivered_at timestamptz,
  content_draft text,
  content_final text,
  qa_score integer,
  qa_feedback jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
)`,
`create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references cases(id) on delete cascade,
  provider text,
  scheduled_at timestamptz not null,
  zoom_link text,
  zoom_meeting_id text,
  recording_url text,
  transcript text,
  status text default 'scheduled' check (status in ('scheduled','completed','cancelled','no_show')),
  created_at timestamptz default now()
)`,
`create table if not exists billing (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references cases(id) on delete cascade,
  invoice_number text unique,
  invoice_date date default current_date,
  amount numeric(10,2) not null,
  status text default 'unpaid' check (status in ('unpaid','paid','overdue','disputed')),
  paid_at timestamptz,
  payment_method text,
  notes text,
  created_at timestamptz default now()
)`,
`create table if not exists activity_log (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references cases(id) on delete cascade,
  event_type text not null,
  event_data jsonb,
  created_by text default 'system',
  created_at timestamptz default now()
)`,
`create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text,
  case_id uuid references cases(id) on delete cascade,
  read boolean default false,
  created_at timestamptz default now()
)`,
`create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql`,
`create trigger cases_updated_at before update on cases
  for each row execute function update_updated_at()`,
`create trigger reports_updated_at before update on reports
  for each row execute function update_updated_at()`,
`create or replace function log_case_status_change()
returns trigger as $$
begin
  if old.status is distinct from new.status then
    insert into activity_log (case_id, event_type, event_data)
    values (new.id, 'status_changed', jsonb_build_object('from', old.status, 'to', new.status));
  end if;
  return new;
end;
$$ language plpgsql`,
`create trigger cases_status_log after update on cases
  for each row execute function log_case_status_change()`,
`create index if not exists idx_cases_status on cases(status)`,
`create index if not exists idx_cases_due_date on cases(due_date)`,
`create index if not exists idx_reports_case_id on reports(case_id)`,
`create index if not exists idx_billing_status on billing(status)`,
`create index if not exists idx_activity_log_case_id on activity_log(case_id)`,
`create index if not exists idx_notifications_read on notifications(read)`
]

for (const stmt of statements) {
  const name = stmt.match(/create\s+(?:or replace\s+)?(?:table|function|trigger|index)\s+(?:if\s+not\s+exists\s+)?(\S+)/i)?.[1] || stmt.slice(0,40)
  const result = await runSQL(stmt)
  if (result.status === 200 || result.status === 201) {
    console.log(`✅ ${name}`)
  } else {
    const body = JSON.parse(result.body || '{}')
    if (body.message?.includes('already exists')) {
      console.log(`⚠️  Already exists: ${name}`)
    } else {
      console.log(`❌ ${name}: ${result.status} — ${result.body?.slice(0,100)}`)
    }
  }
}
console.log('\nDone.')
