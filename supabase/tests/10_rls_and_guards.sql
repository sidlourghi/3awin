-- RLS + guard tests. Run after the shim (local) or on a fresh Supabase dev DB.
-- Every check prints PASS or raises. Run with: psql -v ON_ERROR_STOP=1 -f ...
\set QUIET on
set client_min_messages = warning;

create schema if not exists t;
create or replace function t.as_user(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', coalesce(uid::text, ''), false);
  perform set_config('request.jwt.claim.role', case when uid is null then 'anon' else 'authenticated' end, false);
  execute case when uid is null then 'set role anon' else 'set role authenticated' end;
end $$;
create or replace function t.ok(name text) returns void language plpgsql as $$
begin raise warning 'PASS  %', name; end $$;
create or replace function t.check(name text, cond boolean) returns void language plpgsql as $$
begin
  if cond is not true then raise exception 'FAIL  %', name; end if;
  raise warning 'PASS  %', name;
end $$;
create or replace function t.fails(name text, q text, pattern text) returns void language plpgsql as $$
begin
  begin execute q;
  exception when others then
    if sqlerrm ~* pattern then raise warning 'PASS  % (blocked: %)', name, sqlerrm; return; end if;
    raise exception 'FAIL  %: wrong error: %', name, sqlerrm;
  end;
  raise exception 'FAIL  %: expected an error, statement succeeded', name;
end $$;
grant usage on schema t to anon, authenticated;
grant execute on all functions in schema t to anon, authenticated;

-- ── fixtures (as postgres) ──
insert into auth.users (id, email) values
 ('00000000-0000-0000-0000-00000000000a','admin@test'),
 ('00000000-0000-0000-0000-00000000000b','owner@test'),
 ('00000000-0000-0000-0000-00000000000c','donor@test'),
 ('00000000-0000-0000-0000-00000000000d','ver1@test'),
 ('00000000-0000-0000-0000-00000000000e','ver2@test'),
 ('00000000-0000-0000-0000-00000000000f','stranger@test');
update public.profiles set role = 'admin'    where id = '00000000-0000-0000-0000-00000000000a';
update public.profiles set role = 'verifier' where id in ('00000000-0000-0000-0000-00000000000d','00000000-0000-0000-0000-00000000000e');

-- ── owner creates an association ──
select t.as_user('00000000-0000-0000-0000-00000000000b');
insert into public.associations (id, slug, name_ar, registration_number, level, wilaya_code)
values ('aaaaaaaa-0000-0000-0000-000000000001','jam3iya-test','جمعية تجريبية','REG-001','wilaya',18);
select t.check('owner can create association and becomes owner', (exists (select 1 from public.association_members where user_id = auth.uid() and role = 'owner')));
select t.fails('owner cannot self-verify association',
 $q$update public.associations set status='verified' where id='aaaaaaaa-0000-0000-0000-000000000001'$q$, 'only admins');
select t.fails('owner cannot change own platform role',
 $q$update public.profiles set role='admin' where id=auth.uid()$q$, 'permission denied');

insert into public.collection_authorizations (id, association_id, issuing_authority, reference_number, scope_wilayas, valid_from, valid_to)
values ('bbbbbbbb-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','wali de Jijel','AUTH-77-03-001','{18}', current_date - 1, current_date + 30);
select t.fails('owner cannot self-verify authorization',
 $q$update public.collection_authorizations set status='verified' where id='bbbbbbbb-0000-0000-0000-000000000001'$q$, 'only admins');

insert into public.campaigns (id, slug, association_id, authorization_id, category, title_ar, story_ar, wilaya_code, goal_dzd)
values ('cccccccc-0000-0000-0000-000000000001','surgery-child','aaaaaaaa-0000-0000-0000-000000000001','bbbbbbbb-0000-0000-0000-000000000001',
        'medical','عملية جراحية','قصة تجريبية',18,1200000);
select t.fails('member cannot publish directly',
 $q$update public.campaigns set status='published' where id='cccccccc-0000-0000-0000-000000000001'$q$, 'needs an admin');
update public.campaigns set status='in_review' where id='cccccccc-0000-0000-0000-000000000001';
select t.ok('member can submit for review');
reset role;

-- ── stranger / anon visibility ──
select t.as_user('00000000-0000-0000-0000-00000000000f');
select t.check('stranger cannot see pending association', (not exists (select 1 from public.associations where id='aaaaaaaa-0000-0000-0000-000000000001')));
select t.check('stranger cannot see draft/in-review campaign', (not exists (select 1 from public.campaigns)));
select t.fails('stranger cannot read payment secrets', $q$select api_secret_enc from public.payment_accounts$q$, 'permission denied');
select t.fails('browser cannot insert donations',
 $q$insert into public.donations (campaign_id, payment_account_id, amount_dzd, mode) values ('cccccccc-0000-0000-0000-000000000001', gen_random_uuid(), 500, 'test')$q$, 'permission denied');
reset role;

-- ── admin verifies association + authorization, publish guard ──
select t.as_user('00000000-0000-0000-0000-00000000000a');
update public.associations set status='verified' where id='aaaaaaaa-0000-0000-0000-000000000001';
update public.collection_authorizations set status='verified' where id='bbbbbbbb-0000-0000-0000-000000000001';
select t.fails('medical campaign needs a verified case before publishing',
 $q$update public.campaigns set status='published' where id='cccccccc-0000-0000-0000-000000000001'$q$, 'medical case not verified');
insert into public.verifications (id, subject_type, subject_id, "check", assigned_to, second_verifier)
values ('dddddddd-0000-0000-0000-000000000001','campaign','cccccccc-0000-0000-0000-000000000001','medical_case',
        '00000000-0000-0000-0000-00000000000d', null);
reset role;

-- ── two-person rule ──
select t.as_user('00000000-0000-0000-0000-00000000000d');
select t.fails('single verifier cannot pass a medical case',
 $q$update public.verifications set result='passed' where id='dddddddd-0000-0000-0000-000000000001'$q$, 'two different verifiers');
update public.verifications set second_verifier='00000000-0000-0000-0000-00000000000e', result='passed'
 where id='dddddddd-0000-0000-0000-000000000001';
select t.ok('two verifiers can pass a medical case');
reset role;

select t.as_user('00000000-0000-0000-0000-00000000000a');
insert into public.campaigns (id, slug, association_id, authorization_id, category, title_ar, story_ar, wilaya_code, goal_dzd)
values ('cccccccc-0000-0000-0000-000000000002','outside-scope','aaaaaaaa-0000-0000-0000-000000000001','bbbbbbbb-0000-0000-0000-000000000001',
        'families','عائلة','قصة',16,300000);
select t.fails('cannot publish outside authorization wilayas',
 $q$update public.campaigns set status='published' where id='cccccccc-0000-0000-0000-000000000002'$q$, 'outside authorization scope');
update public.campaigns set status='published' where id='cccccccc-0000-0000-0000-000000000001';
select t.ok('admin publishes once every check passed');
reset role;

-- ── published campaign is frozen for members ──
select t.as_user('00000000-0000-0000-0000-00000000000b');
select t.fails('member cannot edit goal after publishing',
 $q$update public.campaigns set goal_dzd=9999999 where id='cccccccc-0000-0000-0000-000000000001'$q$, 'only be changed by an admin');
reset role;

-- ── public read model ──
select t.as_user(null);
select t.check('anon sees published campaign with badges in campaigns_public', ((select badges from public.campaigns_public where slug='surgery-child')
       @> array['association_verified','collection_authorized','case_verified']));
select t.check('anon sees no beneficiaries', (not exists (select 1 from public.beneficiaries)));
insert into public.reports (campaign_id, reason, details) values ('cccccccc-0000-0000-0000-000000000001','fake','test report');
select t.ok('anon can report a campaign');
select t.check('anon cannot read reports', (not exists (select 1 from public.reports)));
reset role;

-- ── money: server (service_role) records donations; expenses capped ──
set role service_role;
select set_config('request.jwt.claim.role','service_role',false);
insert into public.payment_accounts (id, association_id, provider, mode, api_secret_enc)
values ('eeeeeeee-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','chargily','test','\x00');
insert into public.donations (campaign_id, payment_account_id, provider_checkout_id, amount_dzd, mode, status, paid_at, donor_id)
values ('cccccccc-0000-0000-0000-000000000001','eeeeeeee-0000-0000-0000-000000000001','chk_1',50000,'test','paid',now(),'00000000-0000-0000-0000-00000000000c');
reset role;

select t.as_user('00000000-0000-0000-0000-00000000000b');
insert into public.documents (id, owner_type, owner_id, kind, storage_path)
values ('ffffffff-0000-0000-0000-000000000001','campaign','cccccccc-0000-0000-0000-000000000001','invoice','private/inv1.pdf');
select t.fails('expenses cannot exceed donations',
 $q$insert into public.expenses (campaign_id, amount_dzd, payee, invoice_document_id, paid_at) values ('cccccccc-0000-0000-0000-000000000001', 60000, 'CHU Jijel', 'ffffffff-0000-0000-0000-000000000001', current_date)$q$, 'exceed');
insert into public.expenses (campaign_id, amount_dzd, payee, invoice_document_id, paid_at)
values ('cccccccc-0000-0000-0000-000000000001', 40000, 'CHU Jijel', 'ffffffff-0000-0000-0000-000000000001', current_date);
select t.ok('treasurer/owner records an expense within donations');
select t.check('member sees donations of own campaign', (exists (select 1 from public.donations)));
reset role;

select t.as_user('00000000-0000-0000-0000-00000000000c');
select t.check('donor sees own donation', ((select count(*) from public.donations) = 1));
reset role;
select t.as_user('00000000-0000-0000-0000-00000000000f');
select t.check('stranger sees no donations rows', (not exists (select 1 from public.donations)));
select t.check('stranger cannot see a private invoice', (not exists (select 1 from public.documents)));
reset role;

-- ── private medical document ──
select t.as_user('00000000-0000-0000-0000-00000000000c');
insert into public.case_submissions (id, category, summary, wilaya_code, amount_needed_dzd)
values ('99999999-0000-0000-0000-000000000001','medical','طفل يحتاج إلى عملية في القلب في أقرب وقت',18,800000);
insert into public.documents (id, owner_type, owner_id, kind, storage_path)
values ('ffffffff-0000-0000-0000-000000000002','case','99999999-0000-0000-0000-000000000001','medical_report','private/med1.pdf');
select t.ok('submitter can upload medical report to own case');
reset role;
select t.as_user('00000000-0000-0000-0000-00000000000b');
update public.case_submissions set adopted_by='aaaaaaaa-0000-0000-0000-000000000001', status='adopted'
 where id='99999999-0000-0000-0000-000000000001';
select t.ok('verified association can adopt a case');
select t.check('association member cannot read the medical report', (not exists (select 1 from public.documents where id='ffffffff-0000-0000-0000-000000000002')));
reset role;
select t.as_user('00000000-0000-0000-0000-00000000000e');
select t.check('unassigned verifier cannot read the medical report', (not exists (select 1 from public.documents where id='ffffffff-0000-0000-0000-000000000002')));
reset role;

-- ── expiry job + audit (as a database job: no API session) ──
select set_config('request.jwt.claim.sub','',false), set_config('request.jwt.claim.role','',false);
update public.collection_authorizations set valid_to = current_date - 1, valid_from = current_date - 10
 where id='bbbbbbbb-0000-0000-0000-000000000001';
select t.check('expiry job closed at least one campaign', public.close_expired_campaigns() >= 1);
select t.check('expired authorization closes its campaigns',
  (select status from public.campaigns where id='cccccccc-0000-0000-0000-000000000001') = 'closed');
select t.check('audit log recorded changes, without secrets', ((select count(*) from public.audit_logs) > 10
   and not exists (select 1 from public.audit_logs where diff::text like '%api_secret_enc%')));
select t.as_user('00000000-0000-0000-0000-00000000000b');
select t.check('non-admin cannot read audit log', (not exists (select 1 from public.audit_logs)));
reset role;

\echo 'ALL TESTS PASSED'
