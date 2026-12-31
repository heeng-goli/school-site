-- Bloom Field Public School — Complete Database Schema (Supabase / PostgreSQL)
-- Follows Supabase RLS, security_invoker, app_metadata authorization, and indexing best practices.

create extension if not exists "pgcrypto";

-- 1. Site Settings (singleton row for school branding, contact, payment mode)
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  school_name text not null default 'Bloom Field Public School',
  tagline text not null default 'तमसो माँ ज्योतिर्गमय — Lead us from darkness to light.',
  academic_session text not null default '2026–27',
  affiliation_code text not null default 'CBSE/AFF/214098',
  email text not null default 'admissions@bloomacademy.edu.in',
  phone text not null default '+91 98765 43210',
  address text not null default '42 Botanical Lane, Sector 14, Gurugram, Haryana 122001',
  ticker_text text not null default 'Admissions Open for Academic Session 2026–27 • Early Bird Scholarship closes 31st March • Annual Science & Art Showcase on 18th Feb',
  payment_mode text not null default 'demo' check (payment_mode in ('demo', 'razorpay_live')),
  razorpay_key_id text default '',
  late_fee_per_month numeric(10,2) not null default 500 check (late_fee_per_month >= 0),
  updated_at timestamptz not null default now()
);

-- 2. Admin / Staff Roles & Permissions
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'editor' check (role in ('super_admin', 'accountant', 'academic_head', 'editor')),
  department text not null default 'Administration',
  is_active boolean not null default true,
  permissions jsonb not null default '{
    "manage_fees": false,
    "view_payments": false,
    "record_payments": false,
    "manage_admissions": false,
    "manage_notices": false,
    "manage_settings": false,
    "manage_users": false,
    "view_audit_logs": false
  }'::jsonb,
  last_login_at timestamptz,
  created_at timestamptz not null default now()
);

-- 3. Fee Structures (published publicly, editable by authorized admins)
create table if not exists public.fee_structures (
  id uuid primary key default gen_random_uuid(),
  grade_group text not null,
  grades_label text not null,
  tuition_annual numeric(12,2) not null check (tuition_annual >= 0),
  admission_one_time numeric(12,2) not null default 0 check (admission_one_time >= 0),
  development_annual numeric(12,2) not null default 0 check (development_annual >= 0),
  activity_lab_annual numeric(12,2) not null default 0 check (activity_lab_annual >= 0),
  transport_optional_annual numeric(12,2) not null default 0 check (transport_optional_annual >= 0),
  due_date_label text not null default '10th of each quarter',
  highlights text[] not null default '{}',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 4. Students Registry
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  admission_no text not null unique,
  full_name text not null,
  parent_name text not null,
  parent_email text not null,
  parent_phone text not null,
  grade text not null,
  section text not null default 'A',
  fee_structure_id uuid references public.fee_structures(id) on delete set null,
  has_transport boolean not null default false,
  has_meal_plan boolean not null default false,
  total_annual_fee numeric(12,2) not null check (total_annual_fee >= 0),
  paid_amount numeric(12,2) not null default 0 check (paid_amount >= 0),
  fee_status text not null default 'pending' check (fee_status in ('paid', 'partial', 'pending')),
  created_at timestamptz not null default now()
);

create index if not exists idx_students_fee_structure_id on public.students(fee_structure_id);
create index if not exists idx_students_fee_status on public.students(fee_status);
create index if not exists idx_students_admission_no on public.students(admission_no);

-- 5. Fee Payments & Receipts (Razorpay-ready)
create table if not exists public.fee_payments (
  id uuid primary key default gen_random_uuid(),
  receipt_no text not null unique,
  student_id uuid references public.students(id) on delete cascade not null,
  admission_no text not null,
  student_name text not null,
  grade text not null,
  period_label text not null,
  base_amount numeric(12,2) not null check (base_amount >= 0),
  addons_amount numeric(12,2) not null default 0 check (addons_amount >= 0),
  late_fee numeric(12,2) not null default 0 check (late_fee >= 0),
  total_amount numeric(12,2) not null check (total_amount >= 0),
  payment_method text not null default 'razorpay_demo' check (payment_method in ('razorpay_upi', 'razorpay_card', 'razorpay_netbanking', 'razorpay_demo', 'cash', 'bank_transfer')),
  status text not null default 'paid' check (status in ('paid', 'pending', 'failed', 'refunded')),
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  paid_at timestamptz not null default now()
);

create index if not exists idx_fee_payments_student_id on public.fee_payments(student_id);
create index if not exists idx_fee_payments_status on public.fee_payments(status);
create index if not exists idx_fee_payments_paid_at on public.fee_payments(paid_at desc);

-- 6. Admission Inquiries
create table if not exists public.admission_inquiries (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  parent_name text not null,
  email text not null,
  phone text not null,
  applying_grade text not null,
  message text default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'scheduled', 'approved', 'declined')),
  created_at timestamptz not null default now()
);

-- 7. Notices & Campus Events
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Notice', 'Event', 'Circular', 'Holiday', 'Achievement')),
  summary text not null,
  event_date date not null default current_date,
  is_pinned boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. Audit Logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  actor_role text not null,
  action text not null,
  target text not null,
  details text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created_at on public.audit_logs(created_at desc);

-- Enable Row Level Security on EVERY public table
alter table public.site_settings enable row level security;
alter table public.admin_users enable row level security;
alter table public.fee_structures enable row level security;
alter table public.students enable row level security;
alter table public.fee_payments enable row level security;
alter table public.admission_inquiries enable row level security;
alter table public.notices enable row level security;
alter table public.audit_logs enable row level security;

-- Helper note: authorization uses app_metadata (NEVER user_metadata)
-- Set role via Supabase Admin API / Dashboard: raw_app_meta_data = {"role": "super_admin"}

-- Public READ policies
create policy "Public can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "Public can read published fee structures"
  on public.fee_structures for select
  to anon, authenticated
  using (is_published = true or (select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'admin', 'accountant', 'academic_head', 'editor'));

create policy "Public can read published notices"
  on public.notices for select
  to anon, authenticated
  using (is_published = true or (select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'admin', 'accountant', 'academic_head', 'editor'));

-- Public INSERT for admission inquiries (rate-limit / CAPTCHA on Edge Function in production)
create policy "Anyone can submit an admission inquiry"
  on public.admission_inquiries for insert
  to anon, authenticated
  with check (status = 'new');

-- Admin full access policies (app_metadata role check)
create policy "Admins manage site settings"
  on public.site_settings for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

create policy "Admins read admin_users"
  on public.admin_users for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'admin'));

create policy "Super admins manage admin_users"
  on public.admin_users for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

create policy "Authorized admins manage fee structures"
  on public.fee_structures for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'accountant'))
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'accountant'));

create policy "Authorized admins manage students"
  on public.students for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'accountant', 'academic_head'))
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'accountant', 'academic_head'));

create policy "Authorized admins view and record fee payments"
  on public.fee_payments for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'accountant'))
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'accountant'));

create policy "Authorized admins manage admission inquiries"
  on public.admission_inquiries for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'academic_head', 'editor'))
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'academic_head', 'editor'));

create policy "Authorized admins manage notices"
  on public.notices for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'academic_head', 'editor'))
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'academic_head', 'editor'));

create policy "Admins read audit logs"
  on public.audit_logs for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'admin'));

create policy "Authenticated admins insert audit logs"
  on public.audit_logs for insert
  to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('super_admin', 'accountant', 'academic_head', 'editor'));

-- Explicit Data API grants (RLS enforces row-level authorization)
grant select on public.site_settings, public.fee_structures, public.notices to anon, authenticated;
grant insert on public.admission_inquiries to anon, authenticated;
grant select, insert, update, delete on public.site_settings, public.admin_users, public.fee_structures, public.students, public.fee_payments, public.admission_inquiries, public.notices, public.audit_logs to authenticated;

-- Optional reporting view with security_invoker so RLS is respected
create or replace view public.fee_collection_summary
with (security_invoker = true) as
select
  grade,
  count(*) as student_count,
  sum(total_annual_fee) as total_expected,
  sum(paid_amount) as total_collected,
  sum(greatest(total_annual_fee - paid_amount, 0)) as total_pending
from public.students
group by grade;
