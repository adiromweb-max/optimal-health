-- Grow payments (22.12.2026)
-- Paid plans through Grow (formerly Meshulam). The edge functions grow-checkout, grow-notify, grow-cancel
-- and grow-admin are the only writers here: they use the service role key, which skips RLS.
-- The app reads its own payments through my_payments() (no secret Grow tokens leave the database),
-- and the admin reads all of them through admin_payments().
-- Safe to run more than once.

-- 1. Payments
create table if not exists public.payments (
  id                      uuid primary key default gen_random_uuid(),
  user_id                 uuid not null references auth.users(id) on delete cascade,
  plan                    text not null,              -- single_year, family_year, addon_year, clinic_month ... (grow-core.ts PLANS)
  kind                    text not null,              -- single | family | addon | clinic
  tier                    text,                       -- clinic | pro | private (clinic plans)
  period                  text not null check (period in ('year', 'month')),
  amount                  numeric(10,2) not null check (amount > 0),   -- charged amount, VAT included
  currency                text not null default 'ILS',
  status                  text not null default 'pending'
                          check (status in ('pending', 'paid', 'failed', 'refunded', 'cancelled', 'review')),
  recurring               boolean not null default false,   -- Grow direct debit (later charges arrive on their own)
  parent_id               uuid references public.payments(id) on delete set null,  -- later charges point at the first one
  grow_env                text not null default 'sandbox',
  grow_process_id         text,
  grow_process_token      text,                       -- secret of the payment page, used to authenticate the callback
  grow_transaction_id     text,
  grow_transaction_token  text,
  grow_asmachta           text,
  grow_direct_debit_id    text,
  grow_recurring_debit_id text,
  card_suffix             text,                       -- last 4 digits only
  card_brand              text,
  period_start            date,
  period_end              date,
  founders_bonus          boolean not null default false,
  error                   text,
  note                    text,
  notify_raw              jsonb,                      -- the callback, without card expiry, tokens or bank details
  created_at              timestamptz not null default now(),
  paid_at                 timestamptz,
  applied_at              timestamptz,                -- plan applied to the account (exactly once)
  approved_at             timestamptz,                -- approveTransaction sent to Grow
  refund_requested_at     timestamptz,
  refund_due              numeric(10,2),
  refund_extended         boolean not null default false,
  refunded_at             timestamptz,
  refund_amount           numeric(10,2),
  cancelled_at            timestamptz                 -- recurring charge stopped at Grow
);
create index if not exists payments_user on public.payments(user_id, created_at desc);
create index if not exists payments_status on public.payments(status, created_at desc);
create unique index if not exists payments_grow_tx on public.payments(grow_env, grow_transaction_id) where grow_transaction_id is not null;
create index if not exists payments_direct_debit on public.payments(grow_direct_debit_id) where grow_direct_debit_id is not null;
create index if not exists payments_recurring_debit on public.payments(grow_recurring_debit_id) where grow_recurring_debit_id is not null;
alter table public.payments enable row level security;
-- No select policy for users on purpose: the table holds Grow tokens. Users read my_payments() below.
drop policy if exists payments_admin_read on public.payments;
create policy payments_admin_read on public.payments for select
  using (lower(coalesce(auth.jwt() ->> 'email', '')) in ('adialon27@gmail.com', 'adiromweb@gmail.com'));

-- 2. Every callback from Grow, kept for audit (card data stripped in the function)
create table if not exists public.grow_events (
  id             bigint generated always as identity primary key,
  received_at    timestamptz not null default now(),
  payment_id     uuid references public.payments(id) on delete set null,
  transaction_id text,
  result         text,
  raw            jsonb
);
create index if not exists grow_events_payment on public.grow_events(payment_id);
alter table public.grow_events enable row level security;   -- no policies: service role only

-- 3. Billing fields on the account
alter table public.profiles add column if not exists plan_tier text;                -- clinic | pro | private
alter table public.profiles add column if not exists plan_period text;              -- year | month
alter table public.profiles add column if not exists plan_renews boolean not null default false;   -- Grow will charge again by itself
alter table public.profiles add column if not exists cancel_at_period_end boolean not null default false;
alter table public.profiles add column if not exists billing_status text;           -- ok | past_due | cancel_pending
alter table public.profiles add column if not exists billing_payment_id uuid references public.payments(id) on delete set null;
alter table public.profiles add column if not exists founders_used boolean not null default false;

-- 4. The signed-in user's payment history (safe columns only)
create or replace function public.my_payments()
returns table (id uuid, plan text, kind text, tier text, period text, amount numeric, currency text, status text,
               recurring boolean, card_suffix text, card_brand text, period_start date, period_end date,
               founders_bonus boolean, created_at timestamptz, paid_at timestamptz, refund_requested_at timestamptz,
               refund_due numeric, refunded_at timestamptz, refund_amount numeric, cancelled_at timestamptz)
language sql security definer set search_path = public stable as $$
  select p.id, p.plan, p.kind, p.tier, p.period, p.amount, p.currency, p.status, p.recurring, p.card_suffix, p.card_brand,
         p.period_start, p.period_end, p.founders_bonus, p.created_at, p.paid_at, p.refund_requested_at, p.refund_due,
         p.refunded_at, p.refund_amount, p.cancelled_at
    from payments p
   where p.user_id = auth.uid() and p.status <> 'cancelled'
   order by p.created_at desc
   limit 100;
$$;
revoke all on function public.my_payments() from public, anon;
grant execute on function public.my_payments() to authenticated;

-- 5. Admin: all payments with the account email, and totals
create or replace function public.admin_payments(p_limit integer default 300)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare res jsonb;
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) not in ('adialon27@gmail.com', 'adiromweb@gmail.com') then
    raise exception 'forbidden';
  end if;
  select jsonb_build_object(
    'rows', coalesce((select jsonb_agg(r order by r.created_at desc) from (
        select p.id, p.user_id, u.email, p.plan, p.kind, p.tier, p.period, p.amount, p.status, p.recurring, p.parent_id,
               p.grow_env, p.grow_asmachta, p.card_suffix, p.card_brand, p.period_start, p.period_end, p.founders_bonus,
               p.error, p.note, p.created_at, p.paid_at, p.approved_at, p.refund_requested_at, p.refund_due,
               p.refund_extended, p.refunded_at, p.refund_amount, p.cancelled_at,
               pr.plan_until, pr.cancel_at_period_end, pr.billing_status
          from payments p
          left join auth.users u on u.id = p.user_id
          left join profiles pr on pr.id = p.user_id
         where p.status <> 'cancelled' or p.created_at > now() - interval '3 days'
         order by p.created_at desc
         limit greatest(1, least(p_limit, 1000))) r), '[]'::jsonb),
    'totals', (select jsonb_build_object(
        'paid_all',    coalesce(sum(amount) filter (where status in ('paid', 'refunded') and grow_env = 'production'), 0),
        'refunded_all', coalesce(sum(refund_amount) filter (where status = 'refunded' and grow_env = 'production'), 0),
        'paid_month',  coalesce(sum(amount) filter (where status in ('paid', 'refunded') and grow_env = 'production'
                         and paid_at >= date_trunc('month', now())), 0),
        'count_paid',  count(*) filter (where status = 'paid' and grow_env = 'production'),
        'open_refunds', count(*) filter (where status = 'paid' and refund_requested_at is not null),
        'review',      count(*) filter (where status = 'review'),
        'sandbox_paid', coalesce(sum(amount) filter (where status = 'paid' and grow_env = 'sandbox'), 0))
      from payments));
  return res;
end $$;
revoke all on function public.admin_payments(integer) from public, anon;
grant execute on function public.admin_payments(integer) to authenticated;

-- 6. How many extra profiles (besides the owner) an account may hold. Same rule as familyAllowance() in grow-core.ts:
--    family plan: 4; single plan paid through Grow: one per valid extra-profile payment, up to 4;
--    accounts from before Grow (gift code, manual approval) and the free list: unchanged (4 when they have a plan).
create or replace function public.family_allowance(p_owner uuid)
returns integer language plpgsql security definer set search_path = public stable as $$
declare pr profiles; em text; n integer;
begin
  select * into pr from profiles where id = p_owner;
  if pr.id is null then return 0; end if;
  select lower(email) into em from auth.users where id = p_owner;
  if em in ('adialon27@gmail.com', 'adiromweb@gmail.com', 'ddkeret@zahav.net.il') then return 4; end if;
  if pr.account_type = 'clinic' then return null; end if;            -- clinics have their own seat cap
  if pr.plan_source = 'grow' then
    if pr.plan_until is null or pr.plan_until < current_date then return 0; end if;
    if pr.plan = 'family' then return 4; end if;
    select count(*) into n from payments
     where user_id = p_owner and plan = 'addon_year' and status = 'paid' and period_end >= current_date;
    return least(4, n);
  end if;
  return case when coalesce(pr.plan, '') <> '' then 4 else 0 end;
end $$;
revoke all on function public.family_allowance(uuid) from public, anon;

create or replace function public.enforce_family_profiles()
returns trigger language plpgsql security definer set search_path = public as $$
declare a integer; n integer;
begin
  if tg_op = 'UPDATE' and not (old.archived and not new.archived) then return new; end if;
  if new.archived then return new; end if;
  a := family_allowance(new.owner);
  if a is null then return new; end if;   -- clinic: enforce_clinic_seats handles it
  select count(*) into n from sub_profiles where owner = new.owner and not archived and id <> new.id;
  if n >= a then raise exception 'family_profiles_full' using hint = a::text; end if;
  return new;
end $$;
drop trigger if exists family_profiles_cap on public.sub_profiles;
create trigger family_profiles_cap before insert or update of archived on public.sub_profiles
  for each row execute function public.enforce_family_profiles();

-- 7. The new billing columns, and plans paid through Grow, can only be changed by the server
--    (these payment functions use the service role; security-definer functions run as their owner).
--    A signed-in user updating their own profile row from the browser can still change name, sex,
--    clinic branding and the like, and can still turn "approved" off (the existing self-cancel).
--    Older paths (gift codes, clinic codes, manual approval) are not touched by this guard.
create or replace function public.guard_billing_columns()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') and (
       new.plan_tier is distinct from old.plan_tier or new.plan_period is distinct from old.plan_period
    or new.plan_renews is distinct from old.plan_renews or new.cancel_at_period_end is distinct from old.cancel_at_period_end
    or new.billing_status is distinct from old.billing_status or new.billing_payment_id is distinct from old.billing_payment_id
    or new.founders_used is distinct from old.founders_used
    or (new.plan_source = 'grow' and old.plan_source is distinct from 'grow')
    or (old.plan_source = 'grow' and (new.plan_until is distinct from old.plan_until or new.plan is distinct from old.plan
        or new.plan_source is distinct from old.plan_source or new.account_type is distinct from old.account_type
        or new.clinic_seats is distinct from old.clinic_seats))) then
    raise exception 'billing_fields_server_only';
  end if;
  return new;
end $$;
drop trigger if exists profiles_billing_guard on public.profiles;
create trigger profiles_billing_guard before update on public.profiles
  for each row execute function public.guard_billing_columns();

-- 8. RECOMMENDED, NOT RUN BY THIS FILE: check that a user cannot give themselves a plan from the browser.
--    Signed in as a normal test user, in the browser console of the app:
--      await sb.from("profiles").update({ plan_until: "2099-01-01" }).eq("id", PROFILE.id)
--    If that succeeds, the profiles update policy is too open (that's older than this file). The fix is a
--    guard like the one above for plan_until, plan, plan_source, account_type, clinic_seats and approved
--    (false to true). Before adding it, confirm redeem_coupon, set_profile_basics and add_sub_profile are
--    "security definer" functions, otherwise the guard would block them:
--      select proname, prosecdef from pg_proc where proname in ('redeem_coupon', 'set_profile_basics', 'add_sub_profile');
