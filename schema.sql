-- PEUSA Dashboard Schema
-- Apply via Supabase SQL Editor

-- Cases
create table if not exists cases (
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
);

-- Documents
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references cases(id) on delete cascade,
  file_name text not null,
  file_url text,
  doc_type text,
  uploaded_at timestamptz default now()
);

-- Reports
create table if not exists reports (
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
);

-- Appointments
create table if not exists appointments (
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
);

-- Billing
create table if not exists billing (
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
);

-- Activity Log
create table if not exists activity_log (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references cases(id) on delete cascade,
  event_type text not null,
  event_data jsonb,
  created_by text default 'system',
  created_at timestamptz default now()
);

-- Notifications
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text,
  case_id uuid references cases(id) on delete cascade,
  read boolean default false,
  created_at timestamptz default now()
);

-- Auto-update updated_at trigger
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger cases_updated_at before update on cases
  for each row execute function update_updated_at();

create trigger reports_updated_at before update on reports
  for each row execute function update_updated_at();

-- Auto-log case status changes
create or replace function log_case_status_change()
returns trigger as $$
begin
  if old.status is distinct from new.status then
    insert into activity_log (case_id, event_type, event_data)
    values (new.id, 'status_changed', jsonb_build_object('from', old.status, 'to', new.status));
  end if;
  return new;
end;
$$ language plpgsql;

create trigger cases_status_log after update on cases
  for each row execute function log_case_status_change();

-- Indexes
create index if not exists idx_cases_status on cases(status);
create index if not exists idx_cases_due_date on cases(due_date);
create index if not exists idx_reports_case_id on reports(case_id);
create index if not exists idx_billing_status on billing(status);
create index if not exists idx_activity_log_case_id on activity_log(case_id);
create index if not exists idx_notifications_read on notifications(read);
