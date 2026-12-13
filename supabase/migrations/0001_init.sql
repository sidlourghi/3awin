-- 0001_init.sql: core schema, row-level security, guards and audit.
-- Model C: associations collect into their OWN accounts; the platform only records.
-- Tested on PostgreSQL 16 with supabase/tests (see docs/08-testing.md).

create extension if not exists pgcrypto;

-- ───────────────────────── Enums ─────────────────────────
create type public.app_role        as enum ('donor','verifier','admin');
create type public.member_role     as enum ('owner','treasurer','editor');
create type public.campaign_status as enum ('draft','in_review','changes_requested','published','closed','suspended','rejected');
create type public.campaign_category as enum ('medical','families','emergency','orphans','disaster','equipment','community');
create type public.check_type      as enum ('identity','association','authorization','beneficiary','medical_case','expense');
create type public.check_result    as enum ('pending','passed','failed');
create type public.doc_kind        as enum ('national_id','association_receipt','statutes','authorization','medical_report','medical_quote','consent','invoice','other');
create type public.donation_status as enum ('pending','paid','failed','canceled','refunded');
create type public.report_status   as enum ('open','investigating','resolved','dismissed');

-- ───────────────────────── Tables ─────────────────────────
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  phone text unique,
  phone_verified boolean not null default false,
  role public.app_role not null default 'donor',
  locale text not null default 'ar' check (locale in ('ar','fr','en')),
  created_at timestamptz not null default now()
);

create table public.associations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{3,80}$'),
  name_ar text not null,
  name_fr text,
  registration_number text not null,
  level text not null check (level in ('communal','wilaya','inter_wilaya','national')),
  wilaya_code int not null check (wilaya_code between 1 and 69),
  description_ar text,
  description_fr text,
  logo_path text,
  status text not null default 'pending' check (status in ('pending','verified','suspended')),
  verified_at timestamptz,
  created_by uuid references public.profiles default auth.uid(),
  created_at timestamptz not null default now()
);

create table public.association_members (
  association_id uuid references public.associations on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  role public.member_role not null,
  primary key (association_id, user_id)
);

create table public.collection_authorizations (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references public.associations on delete cascade,
  issuing_authority text not null,
  reference_number text not null,
  scope_wilayas int[] not null check (cardinality(scope_wilayas) > 0),
  valid_from date not null,
  valid_to date not null,
  document_id uuid,
  status text not null default 'pending' check (status in ('pending','verified','rejected','expired')),
  created_at timestamptz not null default now(),
  check (valid_to >= valid_from)
);

create table public.payment_accounts (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references public.associations on delete cascade,
  provider text not null check (provider in ('chargily')),
  mode text not null check (mode in ('test','live')),
  api_secret_enc bytea not null,              -- AES-256-GCM, written by the server only
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.case_submissions (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references public.profiles default auth.uid(),
  category public.campaign_category not null,
  summary text not null check (char_length(summary) between 20 and 2000),
  wilaya_code int not null check (wilaya_code between 1 and 69),
  amount_needed_dzd bigint check (amount_needed_dzd > 0),
  adopted_by uuid references public.associations,
  status text not null default 'new' check (status in ('new','under_review','adopted','declined')),
  created_at timestamptz not null default now()
);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{3,100}$'),
  association_id uuid not null references public.associations,
  authorization_id uuid not null references public.collection_authorizations,
  created_by uuid references public.profiles default auth.uid(),
  source_case_id uuid references public.case_submissions,
  category public.campaign_category not null,
  title_ar text not null, title_fr text,
  story_ar text not null, story_fr text,
  wilaya_code int not null check (wilaya_code between 1 and 69),
  goal_dzd bigint not null check (goal_dzd > 0),
  cover_path text,
  status public.campaign_status not null default 'draft',
  starts_at timestamptz,
  ends_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.beneficiaries (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.campaigns on delete cascade,
  case_id uuid references public.case_submissions on delete cascade,
  public_display_name text not null,          -- initials or first name only
  private_full_name text,                     -- never exposed publicly
  consent_document_id uuid,
  check (campaign_id is not null or case_id is not null)
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_type text not null check (owner_type in ('association','authorization','campaign','case','expense','profile')),
  owner_id uuid not null,
  kind public.doc_kind not null,
  storage_path text not null,
  is_public boolean not null default false,
  uploaded_by uuid references public.profiles default auth.uid(),
  created_at timestamptz not null default now(),
  check (not is_public or kind = 'invoice')   -- only invoices can ever be public
);

create table public.verifications (
  id uuid primary key default gen_random_uuid(),
  subject_type text not null check (subject_type in ('association','authorization','campaign','case','expense','profile')),
  subject_id uuid not null,
  "check" public.check_type not null,
  result public.check_result not null default 'pending',
  assigned_to uuid references public.profiles,
  second_verifier uuid references public.profiles,
  notes text,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns,
  payment_account_id uuid not null references public.payment_accounts,
  provider_checkout_id text unique,
  amount_dzd bigint not null check (amount_dzd >= 100),
  donor_id uuid references public.profiles,
  donor_display_name text,
  is_anonymous boolean not null default false,
  mode text not null check (mode in ('test','live')),
  status public.donation_status not null default 'pending',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.campaign_updates (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns on delete cascade,
  author_id uuid references public.profiles default auth.uid(),
  body_ar text not null, body_fr text,
  media_paths text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns,
  amount_dzd bigint not null check (amount_dzd > 0),
  payee text not null,
  invoice_document_id uuid not null references public.documents,
  paid_at date not null,
  verified_by uuid references public.profiles,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns,
  reporter_id uuid references public.profiles default auth.uid(),
  reason text not null check (reason in ('fake','duplicate','misuse','privacy','other')),
  details text check (char_length(details) <= 2000),
  status public.report_status not null default 'open',
  handled_by uuid references public.profiles,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  table_name text,
  row_id text,
  diff jsonb,
  ip inet,
  created_at timestamptz not null default now()
);

create index on public.campaigns (status, category, wilaya_code);
create index on public.donations (campaign_id, status);
create index on public.expenses (campaign_id);
create index on public.verifications (subject_type, subject_id);
create index on public.documents (owner_type, owner_id);

-- ───────────────────────── Helper functions ─────────────────────────
create function public.my_role() returns public.app_role
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid()
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_role() = 'admin', false)
$$;

create function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_role() in ('admin','verifier'), false)
$$;

-- Trusted = admin user, the server's service role, or a database job with no API session (e.g. pg_cron).
create function public.is_trusted() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_admin()
      or auth.role() = 'service_role'
      or (auth.uid() is null and auth.role() not in ('anon','authenticated'))
$$;

create function public.is_member(a uuid, roles public.member_role[] default null) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.association_members m
    where m.association_id = a and m.user_id = auth.uid()
      and (roles is null or m.role = any(roles)))
$$;

create function public.campaign_association(c uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select association_id from public.campaigns where id = c
$$;

-- Association that "owns" any subject, used by documents and verifications.
create function public.owner_association(otype text, oid uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select case otype
    when 'association'   then oid
    when 'authorization' then (select association_id from public.collection_authorizations where id = oid)
    when 'campaign'      then (select association_id from public.campaigns where id = oid)
    when 'expense'       then (select c.association_id from public.expenses e join public.campaigns c on c.id = e.campaign_id where e.id = oid)
    when 'case'          then (select adopted_by from public.case_submissions where id = oid)
  end
$$;

create function public.is_assigned_verifier(otype text, oid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.verifications v
    where v.subject_type = otype and v.subject_id = oid and v.result = 'pending'
      and auth.uid() in (v.assigned_to, v.second_verifier))
$$;

-- ───────────────────────── Triggers: integrity ─────────────────────────
-- New auth user → profile row
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Creator of an association becomes its owner
create function public.add_creator_as_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.created_by is not null then
    insert into public.association_members values (new.id, new.created_by, 'owner');
  end if;
  return new;
end $$;
create trigger association_owner after insert on public.associations
  for each row execute function public.add_creator_as_owner();

-- Only admins verify/suspend associations
create function public.guard_association_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (tg_op = 'INSERT' and new.status <> 'pending')
     or (tg_op = 'UPDATE' and new.status is distinct from old.status) then
    if not public.is_trusted() then
      raise exception 'only admins can change association status';
    end if;
    if new.status = 'verified' then new.verified_at := now(); end if;
  end if;
  return new;
end $$;
create trigger association_status before insert or update on public.associations
  for each row execute function public.guard_association_status();

-- Only admins verify authorizations
create function public.guard_authorization_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (tg_op = 'INSERT' and new.status <> 'pending')
     or (tg_op = 'UPDATE' and new.status is distinct from old.status) then
    if not public.is_trusted() then
      raise exception 'only admins can change authorization status';
    end if;
  end if;
  return new;
end $$;
create trigger authorization_status before insert or update on public.collection_authorizations
  for each row execute function public.guard_authorization_status();

-- Campaign rules: legal publish guard (Ord. 77-03) + allowed status moves
create function public.guard_campaign() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  a public.collection_authorizations;
  assoc_status text;
begin
  select * into a from public.collection_authorizations where id = new.authorization_id;
  if a.association_id <> new.association_id then
    raise exception 'authorization belongs to another association';
  end if;

  if tg_op = 'UPDATE' and new.status is distinct from old.status
     and not public.is_trusted() then
    if not ((old.status in ('draft','changes_requested') and new.status = 'in_review')
         or (old.status = 'in_review' and new.status = 'draft')
         or (old.status = 'published' and new.status = 'closed')) then
      raise exception 'status change % -> % needs an admin', old.status, new.status;
    end if;
  end if;
  -- A published campaign is frozen for members: they may only close it.
  if tg_op = 'UPDATE' and old.status = 'published'
     and not public.is_trusted()
     and (to_jsonb(new) - 'status') <> (to_jsonb(old) - 'status') then
    raise exception 'published campaigns can only be changed by an admin (post an update instead)';
  end if;
  if tg_op = 'INSERT' and new.status not in ('draft','in_review')
     and not public.is_trusted() then
    raise exception 'new campaigns start as draft';
  end if;

  if new.status = 'published' and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    select status into assoc_status from public.associations where id = new.association_id;
    if assoc_status <> 'verified' then
      raise exception 'cannot publish: association not verified';
    end if;
    if a.status <> 'verified' or current_date not between a.valid_from and a.valid_to then
      raise exception 'cannot publish: no valid verified collection authorization';
    end if;
    if not (new.wilaya_code = any(a.scope_wilayas)) then
      raise exception 'cannot publish: wilaya % outside authorization scope', new.wilaya_code;
    end if;
    if new.category = 'medical' and not exists (
         select 1 from public.verifications v
         where v.subject_type = 'campaign' and v.subject_id = new.id
           and v."check" = 'medical_case' and v.result = 'passed') then
      raise exception 'cannot publish: medical case not verified by two verifiers';
    end if;
    new.published_at := now();
  end if;
  return new;
end $$;
create trigger campaign_guard before insert or update on public.campaigns
  for each row execute function public.guard_campaign();

-- Verification rules: two-person rule for medical cases
create function public.guard_verification() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.result is distinct from old.result and new.result <> 'pending' then
    if not public.is_admin() and auth.uid() not in (old.assigned_to, old.second_verifier) then
      raise exception 'only the assigned verifiers can decide';
    end if;
    if new."check" = 'medical_case' and new.result = 'passed'
       and (new.second_verifier is null or new.second_verifier = new.assigned_to) then
      raise exception 'medical cases need two different verifiers';
    end if;
    new.decided_at := now();
  end if;
  return new;
end $$;
create trigger verification_guard before update on public.verifications
  for each row execute function public.guard_verification();

-- Spent can never exceed what was received for a campaign
create function public.guard_expense() returns trigger
language plpgsql security definer set search_path = '' as $$
declare raised bigint; spent bigint;
begin
  select coalesce(sum(amount_dzd), 0) into raised from public.donations
    where campaign_id = new.campaign_id and status = 'paid';
  select coalesce(sum(amount_dzd), 0) into spent from public.expenses
    where campaign_id = new.campaign_id and id <> new.id;
  if spent + new.amount_dzd > raised then
    raise exception 'expenses (% DA) would exceed donations received (% DA)', spent + new.amount_dzd, raised;
  end if;
  if new.verified_by is distinct from (case when tg_op = 'UPDATE' then old.verified_by end)
     and not public.is_trusted() then
    raise exception 'only admins verify expenses';
  end if;
  return new;
end $$;
create trigger expense_guard before insert or update on public.expenses
  for each row execute function public.guard_expense();

-- Close campaigns whose authorization expired (run daily)
create function public.close_expired_campaigns() returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  update public.collection_authorizations set status = 'expired'
    where status = 'verified' and valid_to < current_date;
  update public.campaigns c set status = 'closed'
    from public.collection_authorizations a
    where c.authorization_id = a.id and c.status = 'published' and a.status = 'expired';
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.close_expired_campaigns() from public, anon, authenticated;

do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('close-expired-campaigns', '5 0 * * *', 'select public.close_expired_campaigns()');
  end if;
end $$;

-- ───────────────────────── Audit log ─────────────────────────
create function public.audit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  r := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end - 'api_secret_enc';
  insert into public.audit_logs (actor_id, action, table_name, row_id, diff)
  values (auth.uid(), tg_op, tg_table_name, r->>'id',
          case when tg_op = 'UPDATE' then jsonb_build_object('old', to_jsonb(old) - 'api_secret_enc', 'new', r) else r end);
  return null;
end $$;

do $$ declare t text; begin
  foreach t in array array['profiles','associations','association_members','collection_authorizations',
    'payment_accounts','campaigns','case_submissions','beneficiaries','documents','verifications',
    'donations','expenses','reports'] loop
    execute format('create trigger audit_%1$s after insert or update or delete on public.%1$I
                    for each row execute function public.audit()', t);
  end loop;
end $$;

-- ───────────────────────── Column privileges ─────────────────────────
-- Users may edit only harmless profile fields; phone/role are set by the server or admins.
revoke update on public.profiles from anon, authenticated;
grant update (full_name, locale) on public.profiles to authenticated;

-- The gateway secret is never readable from the API.
revoke select, insert, update on public.payment_accounts from anon, authenticated;
grant select (id, association_id, provider, mode, active, created_at) on public.payment_accounts to authenticated;

-- Donations are written only by the server (webhooks), never by browsers.
revoke insert, update, delete on public.donations from anon, authenticated;
-- Audit log is append-only from triggers.
revoke insert, update, delete on public.audit_logs from anon, authenticated;

-- ───────────────────────── Row-level security ─────────────────────────
do $$ declare t text; begin
  foreach t in array array['profiles','associations','association_members','collection_authorizations',
    'payment_accounts','case_submissions','campaigns','beneficiaries','documents','verifications',
    'donations','campaign_updates','expenses','reports','audit_logs'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- profiles
create policy p_self_read on public.profiles for select using (id = auth.uid() or public.is_staff());
create policy p_self_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy p_admin on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- associations
create policy a_public_read on public.associations for select
  using (status = 'verified' or public.is_member(id) or public.is_staff());
create policy a_create on public.associations for insert to authenticated
  with check (created_by = auth.uid());
create policy a_member_update on public.associations for update
  using (public.is_member(id, '{owner}')) with check (public.is_member(id, '{owner}'));
create policy a_admin on public.associations for all using (public.is_admin()) with check (public.is_admin());

-- association_members
create policy am_read on public.association_members for select
  using (public.is_member(association_id) or public.is_staff());
create policy am_owner_manage on public.association_members for all
  using (public.is_member(association_id, '{owner}')) with check (public.is_member(association_id, '{owner}'));
create policy am_admin on public.association_members for all using (public.is_admin()) with check (public.is_admin());

-- collection_authorizations (reference numbers are shown publicly on campaigns)
create policy ca_read on public.collection_authorizations for select
  using (status in ('verified','expired') or public.is_member(association_id) or public.is_staff());
create policy ca_member_write on public.collection_authorizations for insert
  with check (public.is_member(association_id, '{owner,treasurer}'));
create policy ca_member_update on public.collection_authorizations for update
  using (public.is_member(association_id, '{owner,treasurer}') and status = 'pending')
  with check (public.is_member(association_id, '{owner,treasurer}'));
create policy ca_admin on public.collection_authorizations for all using (public.is_admin()) with check (public.is_admin());

-- payment_accounts (writes go through the server with the service role)
create policy pa_read on public.payment_accounts for select
  using (public.is_member(association_id, '{owner,treasurer}') or public.is_admin());

-- case_submissions
create policy cs_insert on public.case_submissions for insert to authenticated
  with check (submitted_by = auth.uid() and adopted_by is null and status = 'new');
create policy cs_read on public.case_submissions for select using (
  submitted_by = auth.uid() or public.is_staff()
  or (adopted_by is not null and public.is_member(adopted_by))
  or (status in ('new','under_review') and exists (
        select 1 from public.association_members m join public.associations a on a.id = m.association_id
        where m.user_id = auth.uid() and a.status = 'verified')));
create policy cs_adopt on public.case_submissions for update
  using (adopted_by is null and status in ('new','under_review'))
  with check (status = 'adopted' and public.is_member(adopted_by, '{owner,editor}')
              and exists (select 1 from public.associations where id = adopted_by and status = 'verified'));
create policy cs_admin on public.case_submissions for all using (public.is_admin()) with check (public.is_admin());

-- campaigns (public reads go through the campaigns_public view)
create policy c_read on public.campaigns for select
  using (status in ('published','closed') or public.is_member(association_id) or public.is_staff());
create policy c_insert on public.campaigns for insert
  with check (public.is_member(association_id, '{owner,editor}'));
create policy c_update on public.campaigns for update
  using (public.is_member(association_id, '{owner,editor}') and status in ('draft','changes_requested','in_review','published'))
  with check (public.is_member(association_id, '{owner,editor}'));
create policy c_admin on public.campaigns for all using (public.is_admin()) with check (public.is_admin());

-- beneficiaries: never public
create policy b_read on public.beneficiaries for select using (
  public.is_staff()
  or (campaign_id is not null and public.is_member(public.campaign_association(campaign_id)))
  or (case_id is not null and exists (select 1 from public.case_submissions s where s.id = case_id and s.submitted_by = auth.uid())));
create policy b_write on public.beneficiaries for insert with check (
  (campaign_id is not null and public.is_member(public.campaign_association(campaign_id), '{owner,editor}'))
  or (case_id is not null and exists (select 1 from public.case_submissions s where s.id = case_id and s.submitted_by = auth.uid())));
create policy b_admin on public.beneficiaries for all using (public.is_admin()) with check (public.is_admin());

-- documents: medical and ID files only for admins and assigned verifiers
create policy d_read on public.documents for select using (
  public.is_admin()
  or public.is_assigned_verifier(owner_type, owner_id)
  or uploaded_by = auth.uid()
  or (is_public and kind = 'invoice')
  or (kind not in ('national_id','medical_report','medical_quote','consent')
      and public.is_member(public.owner_association(owner_type, owner_id))));
create policy d_insert on public.documents for insert with check (
  uploaded_by = auth.uid() and not is_public and (
    (owner_type = 'case' and exists (select 1 from public.case_submissions s where s.id = owner_id and s.submitted_by = auth.uid()))
    or (owner_type = 'profile' and owner_id = auth.uid())
    or public.is_member(public.owner_association(owner_type, owner_id))));
create policy d_admin on public.documents for all using (public.is_admin()) with check (public.is_admin());

-- verifications
create policy v_read on public.verifications for select using (
  public.is_admin() or auth.uid() in (assigned_to, second_verifier)
  or public.is_member(public.owner_association(subject_type, subject_id)));
create policy v_decide on public.verifications for update
  using (public.my_role() = 'verifier' and auth.uid() in (assigned_to, second_verifier))
  with check (public.my_role() = 'verifier');
create policy v_admin on public.verifications for all using (public.is_admin()) with check (public.is_admin());

-- donations (inserted/updated by the server only)
create policy dn_read on public.donations for select using (
  donor_id = auth.uid() or public.is_member(public.campaign_association(campaign_id)) or public.is_admin());

-- campaign_updates
create policy cu_read on public.campaign_updates for select using (
  exists (select 1 from public.campaigns c where c.id = campaign_id and c.status in ('published','closed'))
  or public.is_member(public.campaign_association(campaign_id)) or public.is_staff());
create policy cu_write on public.campaign_updates for insert
  with check (author_id = auth.uid() and public.is_member(public.campaign_association(campaign_id), '{owner,editor}'));
create policy cu_admin on public.campaign_updates for all using (public.is_admin()) with check (public.is_admin());

-- expenses
create policy e_read on public.expenses for select using (
  exists (select 1 from public.campaigns c where c.id = campaign_id and c.status in ('published','closed'))
  or public.is_member(public.campaign_association(campaign_id)) or public.is_staff());
create policy e_write on public.expenses for insert
  with check (verified_by is null and public.is_member(public.campaign_association(campaign_id), '{owner,treasurer}'));
create policy e_admin on public.expenses for all using (public.is_admin()) with check (public.is_admin());

-- reports (guests may report; only staff read)
create policy r_insert on public.reports for insert to anon, authenticated
  with check (reporter_id is not distinct from auth.uid() and status = 'open');
create policy r_read on public.reports for select using (reporter_id = auth.uid() or public.is_staff());
create policy r_admin on public.reports for all using (public.is_admin()) with check (public.is_admin());

-- audit_logs: admins read only
create policy al_read on public.audit_logs for select using (public.is_admin());

-- ───────────────────────── Public read model ─────────────────────────
create function public.campaign_badges(c public.campaigns) returns text[]
language sql stable security definer set search_path = '' as $$
  select array_remove(array[
    case when (select status from public.associations where id = c.association_id) = 'verified'
         then 'association_verified' end,
    case when exists (select 1 from public.collection_authorizations a where a.id = c.authorization_id
                      and a.status = 'verified' and current_date between a.valid_from and a.valid_to)
         then 'collection_authorized' end,
    case when exists (select 1 from public.verifications v where v.subject_type = 'profile'
                      and v.subject_id = c.created_by and v."check" = 'identity' and v.result = 'passed')
         then 'organizer_identity_verified' end,
    case when exists (select 1 from public.verifications v where v.subject_type = 'campaign'
                      and v.subject_id = c.id and v."check" in ('beneficiary','medical_case') and v.result = 'passed')
         then 'case_verified' end,
    case when exists (select 1 from public.expenses e where e.campaign_id = c.id and e.verified_by is not null)
         then 'expenses_documented' end
  ], null)
$$;

-- Runs as owner on purpose: exposes ONLY safe columns of published/closed campaigns.
create view public.campaigns_public with (security_barrier = true) as
select c.id, c.slug, c.association_id, s.slug as association_slug, s.name_ar as association_name_ar,
       s.name_fr as association_name_fr, a.reference_number as authorization_ref,
       a.issuing_authority, a.valid_to as authorization_valid_to,
       c.category, c.title_ar, c.title_fr, c.story_ar, c.story_fr, c.wilaya_code, c.goal_dzd,
       c.cover_path, c.status, c.published_at, c.ends_at,
       coalesce((select sum(d.amount_dzd) from public.donations d where d.campaign_id = c.id and d.status = 'paid'), 0) as raised_dzd,
       coalesce((select sum(e.amount_dzd) from public.expenses e where e.campaign_id = c.id and e.verified_by is not null), 0) as spent_verified_dzd,
       (select count(*) from public.donations d where d.campaign_id = c.id and d.status = 'paid') as donor_count,
       (select bool_or(d.mode = 'test') from public.donations d where d.campaign_id = c.id) as has_test_donations,
       public.campaign_badges(c) as badges
from public.campaigns c
join public.associations s on s.id = c.association_id
join public.collection_authorizations a on a.id = c.authorization_id
where c.status in ('published','closed');

revoke all on public.campaigns_public from anon, authenticated;
grant select on public.campaigns_public to anon, authenticated;
