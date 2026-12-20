-- Clinics layer (20.12.2026)
-- A clinic is a regular account in clinic mode. Its patients are sub_profiles it owns;
-- the clinic uploads the tests itself. A patient can optionally link their own login to
-- their clinic profile with a personal access code, and then sees it read-only.

-- 1. Clinic fields on the account
alter table public.profiles add column if not exists account_type text not null default 'personal';
alter table public.profiles add column if not exists clinic jsonb;           -- {name, doctor, kind, logo, color}
alter table public.profiles add column if not exists clinic_seats integer;   -- patients included in the clinic plan

-- 2. Patient fields on sub profiles
alter table public.sub_profiles add column if not exists phone text;
alter table public.sub_profiles add column if not exists email text;
alter table public.sub_profiles add column if not exists ext_ref text;       -- clinic's own file number
alter table public.sub_profiles add column if not exists note text;
alter table public.sub_profiles add column if not exists archived boolean not null default false;
alter table public.sub_profiles add column if not exists recall_months integer;  -- how often to re-test
alter table public.sub_profiles add column if not exists last_contact date;
alter table public.sub_profiles add column if not exists access_code text unique;
alter table public.sub_profiles add column if not exists patient_user uuid references auth.users(id) on delete set null;
create index if not exists sub_profiles_patient_user on public.sub_profiles(patient_user);

-- 3. Patient (linked login) may read their clinic profile and its data, never write
drop policy if exists "patient reads own clinic sub" on public.sub_profiles;
create policy "patient reads own clinic sub" on public.sub_profiles for select
  using (patient_user = auth.uid());

drop policy if exists results_patient_read on public.results;
create policy results_patient_read on public.results for select
  using (sub_id is not null and exists (select 1 from public.sub_profiles s where s.id = results.sub_id and s.patient_user = auth.uid()));
drop policy if exists bp_patient_read on public.bp_readings;
create policy bp_patient_read on public.bp_readings for select
  using (sub_id is not null and exists (select 1 from public.sub_profiles s where s.id = bp_readings.sub_id and s.patient_user = auth.uid()));
drop policy if exists liver_patient_read on public.liver_us;
create policy liver_patient_read on public.liver_us for select
  using (sub_id is not null and exists (select 1 from public.sub_profiles s where s.id = liver_us.sub_id and s.patient_user = auth.uid()));

-- Rows can only be written onto a sub profile the writer owns
drop policy if exists results_sub_owned on public.results;
create policy results_sub_owned on public.results as restrictive for insert
  with check (sub_id is null or exists (select 1 from public.sub_profiles s where s.id = sub_id and s.owner = auth.uid()));
drop policy if exists uploads_sub_owned on public.uploads;
create policy uploads_sub_owned on public.uploads as restrictive for insert
  with check (sub_id is null or exists (select 1 from public.sub_profiles s where s.id = sub_id and s.owner = auth.uid()));
drop policy if exists bp_sub_owned on public.bp_readings;
create policy bp_sub_owned on public.bp_readings as restrictive for insert
  with check (sub_id is null or exists (select 1 from public.sub_profiles s where s.id = sub_id and s.owner = auth.uid()));
drop policy if exists liver_sub_owned on public.liver_us;
create policy liver_sub_owned on public.liver_us as restrictive for insert
  with check (sub_id is null or exists (select 1 from public.sub_profiles s where s.id = sub_id and s.owner = auth.uid()));

-- 4. Clinic-signed action plans per patient
create table if not exists public.action_plans (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null references auth.users(id) on delete cascade,
  sub_id      uuid not null references public.sub_profiles(id) on delete cascade,
  title       text not null,
  items       jsonb not null default '[]'::jsonb,   -- [{t: text, done: bool}]
  note        text,
  signed_by   text,
  signed_at   timestamptz,
  next_test   date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists action_plans_sub on public.action_plans(sub_id);
alter table public.action_plans enable row level security;
drop policy if exists action_plans_owner on public.action_plans;
create policy action_plans_owner on public.action_plans for all
  using (owner = auth.uid())
  with check (owner = auth.uid() and exists (select 1 from public.sub_profiles s where s.id = sub_id and s.owner = auth.uid()));
drop policy if exists action_plans_patient on public.action_plans;
create policy action_plans_patient on public.action_plans for select
  using (signed_at is not null and exists (select 1 from public.sub_profiles s where s.id = action_plans.sub_id and s.patient_user = auth.uid()));

-- 5. Access codes: the clinic issues, the patient redeems, either side can unlink
create or replace function public.clinic_issue_code(p_sub uuid)
returns text language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not exists (select 1 from sub_profiles where id = p_sub and owner = auth.uid()) then raise exception 'not found'; end if;
  select access_code into c from sub_profiles where id = p_sub;
  if c is null then
    loop
      c := upper(substr(translate(encode(extensions.gen_random_bytes(9), 'base64'), '+/=01OIl', ''), 1, 8));
      exit when length(c) = 8 and not exists (select 1 from sub_profiles where access_code = c);
    end loop;
    update sub_profiles set access_code = c where id = p_sub;
  end if;
  return c;
end $$;

create or replace function public.clinic_join(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s sub_profiles; o profiles;
begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'err', 'auth'); end if;
  select * into s from sub_profiles where access_code = upper(trim(p_code)) and not archived;
  if s.id is null then return jsonb_build_object('ok', false, 'err', 'code'); end if;
  if s.owner = auth.uid() then return jsonb_build_object('ok', false, 'err', 'self'); end if;
  if s.patient_user is not null and s.patient_user <> auth.uid() then return jsonb_build_object('ok', false, 'err', 'taken'); end if;
  update sub_profiles set patient_user = auth.uid() where id = s.id;
  select * into o from profiles where id = s.owner;
  return jsonb_build_object('ok', true, 'sub', s.id, 'clinic', coalesce(o.clinic, '{}'::jsonb));
end $$;

create or replace function public.clinic_unlink(p_sub uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update sub_profiles set patient_user = null
   where id = p_sub and (patient_user = auth.uid() or owner = auth.uid());
  return found;
end $$;

create or replace function public.clinic_reset_code(p_sub uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update sub_profiles set access_code = null, patient_user = null where id = p_sub and owner = auth.uid();
  return found;
end $$;

-- Branding of the clinics the signed-in patient is linked to
create or replace function public.my_clinics()
returns table (sub_id uuid, clinic jsonb) language sql security definer set search_path = public stable as $$
  select s.id, coalesce(p.clinic, '{}'::jsonb)
    from sub_profiles s join profiles p on p.id = s.owner
   where s.patient_user = auth.uid() and p.account_type = 'clinic';
$$;

-- 6. Admin: turn an account into a clinic (Adi only)
create or replace function public.admin_set_clinic(p_email text, p_on boolean, p_seats integer default 25, p_until date default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid;
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) not in ('adialon27@gmail.com', 'adiromweb@gmail.com') then
    raise exception 'forbidden';
  end if;
  select id into u from auth.users where lower(email) = lower(trim(p_email));
  if u is null then return jsonb_build_object('ok', false, 'err', 'no user'); end if;
  if p_on then
    update profiles set account_type = 'clinic', clinic_seats = p_seats, plan = 'clinic',
      plan_until = coalesce(p_until, (current_date + interval '1 year')::date), plan_source = 'clinic'
     where id = u;
  else
    update profiles set account_type = 'personal' where id = u;
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- 7. Clinic leads from the landing page form
create table if not exists public.clinic_leads (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  clinic      text,
  kind        text,
  phone       text,
  email       text,
  patients    text,
  note        text,
  lang        text,
  src         text,
  status      text not null default 'new',
  created_at  timestamptz not null default now()
);
alter table public.clinic_leads enable row level security;   -- no policies: only the functions below touch it

create or replace function public.clinic_lead(p_name text, p_clinic text, p_kind text, p_phone text,
  p_email text, p_patients text, p_note text, p_lang text default 'he', p_src text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare k text; lid uuid; body text;
begin
  if length(trim(coalesce(p_name, ''))) < 2 then return jsonb_build_object('ok', false, 'err', 'name'); end if;
  if coalesce(p_phone, '') !~ '^[0-9+\- ]{9,15}$' and coalesce(p_email, '') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    return jsonb_build_object('ok', false, 'err', 'contact');
  end if;
  if (select count(*) from clinic_leads where created_at > now() - interval '1 hour') >= 30 then
    return jsonb_build_object('ok', false, 'err', 'busy');
  end if;
  insert into clinic_leads (name, clinic, kind, phone, email, patients, note, lang, src)
  values (left(trim(p_name), 80), left(trim(p_clinic), 120), left(p_kind, 40), left(trim(p_phone), 20),
          left(lower(trim(p_email)), 120), left(p_patients, 20), left(trim(p_note), 1000), left(p_lang, 5), left(p_src, 120))
  returning id into lid;
  -- instant notification to Adi through the app's own mail function
  select decrypted_secret into k from vault.decrypted_secrets where name = 'nurture_key';
  if k is not null then
    body := '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px;line-height:1.7">'
      || '<h2 style="margin:0 0 10px">ליד חדש לקליניקות</h2>'
      || '<b>שם:</b> ' || replace(replace(replace(coalesce(p_name, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '<br>'
      || '<b>קליניקה:</b> ' || replace(replace(replace(coalesce(p_clinic, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '<br>'
      || '<b>סוג:</b> ' || replace(replace(replace(coalesce(p_kind, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '<br>'
      || '<b>טלפון:</b> ' || replace(replace(replace(coalesce(p_phone, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '<br>'
      || '<b>מייל:</b> ' || replace(replace(replace(coalesce(p_email, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '<br>'
      || '<b>מטופלים בשנה:</b> ' || replace(replace(replace(coalesce(p_patients, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '<br>'
      || '<b>הערה:</b> ' || replace(replace(replace(coalesce(p_note, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '<br>'
      || '<span style="color:#888">שפה: ' || replace(replace(replace(coalesce(p_lang, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || ' · מקור: ' || replace(replace(replace(coalesce(p_src, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '</span></div>';
    perform net.http_post(
      url := 'https://uxgdffvovqtntwjywlsk.supabase.co/functions/v1/nurture-send',
      headers := jsonb_build_object('Content-Type', 'application/json'),
      body := jsonb_build_object('p_key', k, 'to', 'adiromweb@gmail.com',
        'subject', 'אופטימל - ליד קליניקה: ' || coalesce(nullif(trim(p_clinic), ''), trim(p_name)), 'html', body));
  end if;
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.clinic_lead(text, text, text, text, text, text, text, text, text) to anon, authenticated;

create or replace function public.admin_list_clinic_leads()
returns setof public.clinic_leads language plpgsql security definer set search_path = public as $$
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) not in ('adialon27@gmail.com', 'adiromweb@gmail.com') then
    raise exception 'forbidden';
  end if;
  return query select * from clinic_leads order by created_at desc limit 200;
end $$;

-- the nurture key is stored once in the vault (not in this file):
-- select vault.create_secret('<key>', 'nurture_key');
