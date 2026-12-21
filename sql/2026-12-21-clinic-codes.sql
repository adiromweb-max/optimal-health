-- Clinic activation codes + hard patient cap per clinic (21.12.2026)
-- A code turns the redeeming account into a clinic with a fixed number of patient seats.
-- The seat cap is enforced in the database, so it can't drift if the UI changes.

create table if not exists public.clinic_codes (
  code text primary key,
  seats integer not null check (seats > 0),
  months integer not null default 12 check (months between 1 and 60),
  max_uses integer not null default 1,
  uses integer not null default 0,
  note text,
  created_at timestamptz not null default now()
);
alter table public.clinic_codes enable row level security;  -- no policies: only security-definer functions touch it

create table if not exists public.clinic_code_redemptions (
  code text references public.clinic_codes(code) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  redeemed_at timestamptz not null default now(),
  primary key (code, user_id)
);
alter table public.clinic_code_redemptions enable row level security;

create or replace function public.redeem_clinic_code(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); c clinic_codes;
begin
  if u is null then return jsonb_build_object('ok', false, 'err', 'auth'); end if;
  select * into c from clinic_codes where code = upper(trim(p_code)) for update;
  if not found then return jsonb_build_object('ok', false, 'err', 'not_found'); end if;
  if exists (select 1 from clinic_code_redemptions where code = c.code and user_id = u) then
    return jsonb_build_object('ok', true, 'seats', c.seats, 'again', true);
  end if;
  if c.uses >= c.max_uses then return jsonb_build_object('ok', false, 'err', 'used', 'msg', 'הקוד כבר מומש'); end if;
  update profiles set account_type = 'clinic', clinic_seats = c.seats, plan = 'clinic',
    plan_until = (current_date + make_interval(months => c.months))::date, plan_source = 'clinic_code'
   where id = u;
  update clinic_codes set uses = uses + 1 where code = c.code;
  insert into clinic_code_redemptions(code, user_id) values (c.code, u);
  return jsonb_build_object('ok', true, 'seats', c.seats);
end $$;
revoke all on function public.redeem_clinic_code(text) from public, anon;
grant execute on function public.redeem_clinic_code(text) to authenticated;

-- Hard cap: a clinic can't hold more active (non-archived) patients than its seats
create or replace function public.enforce_clinic_seats()
returns trigger language plpgsql security definer set search_path = public as $$
declare t text; s integer; n integer;
begin
  if tg_op = 'UPDATE' and not (old.archived and not new.archived) then return new; end if;
  if new.archived then return new; end if;
  select account_type, clinic_seats into t, s from profiles where id = new.owner;
  if t is distinct from 'clinic' or s is null then return new; end if;
  select count(*) into n from sub_profiles where owner = new.owner and not archived and id <> new.id;
  if n >= s then raise exception 'clinic_seats_full' using hint = s::text; end if;
  return new;
end $$;
drop trigger if exists clinic_seats_cap on public.sub_profiles;
create trigger clinic_seats_cap before insert or update of archived on public.sub_profiles
  for each row execute function public.enforce_clinic_seats();
