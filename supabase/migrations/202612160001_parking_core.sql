-- M2 initial owner-only schema. Apply only to a deliberate ParkAI project.
begin;
create schema if not exists parkai_private;
revoke all on schema parkai_private from public, anon, authenticated;
create table public.parkai_workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete restrict,
  name text not null check (char_length(name) between 1 and 100),
  data_generation bigint not null default 1 check(data_generation>0),
  created_at timestamptz not null default now()
);
create table public.parkai_locations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.parkai_workspaces(id),
  name text not null check(char_length(name) between 1 and 100),
  capacity int check(capacity between 1 and 100000),
  timezone text not null default 'Asia/Kolkata',
  unique(workspace_id,id)
);
create table public.parkai_tariffs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  location_id uuid not null,
  version int not null check(version>0),
  rate_paise bigint not null check(rate_paise between 0 and 10000000),
  grace_minutes int not null check(grace_minutes between 0 and 1440),
  cap_paise bigint check(cap_paise between 0 and 10000000000),
  effective_at timestamptz not null default now(),
  foreign key(workspace_id,location_id) references public.parkai_locations(workspace_id,id),
  unique(workspace_id,location_id,version),
  unique(workspace_id,location_id,id)
);
create table public.parkai_sessions (
  id uuid primary key,
  workspace_id uuid not null,
  location_id uuid not null,
  verified_plate text check(verified_plate ~ '^[A-Z0-9]{3,15}$'),
  opened_at timestamptz not null,
  closed_at timestamptz,
  status text not null default 'active' check(status in ('active','exit_pending','closed')),
  tariff_id uuid not null,
  rate_paise bigint not null check(rate_paise between 0 and 10000000),
  grace_minutes int not null check(grace_minutes between 0 and 1440),
  cap_paise bigint check(cap_paise between 0 and 10000000000),
  fee_paise bigint check(fee_paise>=0),
  settled_at timestamptz,
  revision bigint not null default 1 check(revision>0),
  is_test boolean not null,
  data_generation bigint not null check(data_generation>0),
  foreign key(workspace_id,location_id) references public.parkai_locations(workspace_id,id),
  foreign key(workspace_id,location_id,tariff_id) references public.parkai_tariffs(workspace_id,location_id,id),
  unique(workspace_id,id),
  check((status='active' and fee_paise is null and settled_at is null and closed_at is null)
    or (status='exit_pending' and fee_paise is not null and settled_at is not null and settled_at>=opened_at and closed_at is null)
    or (status='closed' and fee_paise is not null and settled_at is not null and closed_at is not null and settled_at>=opened_at and closed_at>=settled_at))
);
create unique index parkai_one_open_plate on public.parkai_sessions(workspace_id,location_id,is_test,verified_plate) where status <> 'closed' and verified_plate is not null;
create index parkai_sessions_history on public.parkai_sessions(workspace_id,is_test,opened_at desc,id);
create table public.parkai_payments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  session_id uuid not null,
  amount_paise bigint not null check(amount_paise>=0),
  currency text not null default 'INR' check(currency='INR'),
  method text not null check(method in ('cash','free')),
  recorded_by uuid not null references auth.users(id),
  recorded_at timestamptz not null,
  unique(workspace_id,session_id),
  foreign key(workspace_id,session_id) references public.parkai_sessions(workspace_id,id),
  check((method='free' and amount_paise=0) or (method='cash' and amount_paise>0))
);
create table public.parkai_audit (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.parkai_workspaces(id),
  session_id uuid not null,
  actor uuid not null references auth.users(id),
  action text not null check(action in ('entry','settlement','exit')),
  revision bigint not null,
  at timestamptz not null default now(),
  foreign key(workspace_id,session_id) references public.parkai_sessions(workspace_id,id)
);
-- No automatic owner registration. Workspace rows can only be provisioned by a trusted admin.
create function parkai_private.is_owner(w uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.parkai_workspaces where id=w and owner_user_id=auth.uid())
$$;
revoke all on function parkai_private.is_owner(uuid) from public,anon,authenticated;
grant usage on schema parkai_private to authenticated;
grant execute on function parkai_private.is_owner(uuid) to authenticated;
do $$ declare t text; begin
  foreach t in array array['parkai_workspaces','parkai_locations','parkai_tariffs','parkai_sessions','parkai_payments','parkai_audit'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public,anon,authenticated',t);
    execute format('grant select on public.%I to authenticated',t);
    execute format('create policy owner_read on public.%I for select to authenticated using (parkai_private.is_owner(%I))',t,case when t='parkai_workspaces' then 'id' else 'workspace_id' end);
  end loop;
end $$;
-- Integer-paise started-hour tariff. Millisecond elapsed precision matches shared fixtures.
create function parkai_private.fee(entry_at timestamptz, exit_at timestamptz, rate bigint, grace int, cap bigint)
returns bigint language plpgsql immutable set search_path='' as $$
declare ms numeric; amount bigint;
begin
  ms:=floor(extract(epoch from (exit_at-entry_at))*1000);
  if ms is null or ms<0 or ms>31536000000 or rate is null or rate<0 or rate>10000000 or grace is null or grace<0 or grace>1440 or (cap is not null and (cap<0 or cap>10000000000)) then raise exception 'invalid tariff or timestamps'; end if;
  if ms=0 or ms<=grace*60000 or rate=0 then return 0; end if;
  amount:=ceil(ms/3600000)::bigint*rate;
  return case when cap is null then amount else least(amount,cap) end;
end $$;
revoke all on function parkai_private.fee(timestamptz,timestamptz,bigint,int,bigint) from public,anon,authenticated;
-- RPCs derive the actor from auth.uid; never trust a caller-supplied owner.
-- Serialize workspace entry against capacity/duplicate changes; UUID is caller's idempotency key.
create function public.parkai_entry(w uuid,loc uuid,session_id uuid,plate text,tariff uuid,test boolean,generation bigint)
returns public.parkai_sessions language plpgsql security definer set search_path='' as $$
declare ws public.parkai_workspaces; t public.parkai_tariffs; s public.parkai_sessions; c int; normalized text; ts timestamptz:=date_trunc('milliseconds',clock_timestamp());
begin
  if not parkai_private.is_owner(w) then raise exception 'not authorized' using errcode='42501'; end if;
  select * into strict ws from public.parkai_workspaces where id=w for update;
  if generation is distinct from ws.data_generation then raise exception 'stale data generation'; end if;
  if test is null or session_id is null then raise exception 'missing session identity'; end if;
  normalized:=nullif(upper(replace(replace(trim(plate),' ',''),'-','')),'');
  if normalized is not null and (normalized !~ '^[A-Z0-9]{3,15}$' or (test and normalized !~ '^DEMO[0-9]{3}$') or (not test and normalized ~ '^DEMO[0-9]{3}$')) then raise exception 'invalid plate for workspace mode'; end if;
  select * into s from public.parkai_sessions where workspace_id=w and id=session_id;
  if found then
    if s.location_id=loc and s.tariff_id=tariff and s.verified_plate is not distinct from normalized and s.is_test=test and s.data_generation=generation then return s; end if;
    raise exception 'session identifier conflict';
  end if;
  select capacity into strict c from public.parkai_locations where workspace_id=w and id=loc;
  select * into strict t from public.parkai_tariffs where workspace_id=w and location_id=loc and id=tariff and effective_at<=ts;
  if c is not null and (select count(*) from public.parkai_sessions where workspace_id=w and location_id=loc and is_test=test and status<>'closed')>=c then raise exception 'capacity reached'; end if;
  insert into public.parkai_sessions(id,workspace_id,location_id,verified_plate,opened_at,tariff_id,rate_paise,grace_minutes,cap_paise,is_test,data_generation)
    values(session_id,w,loc,normalized,ts,t.id,t.rate_paise,t.grace_minutes,t.cap_paise,test,generation) returning * into s;
  insert into public.parkai_audit(workspace_id,session_id,actor,action,revision) values(w,s.id,auth.uid(),'entry',s.revision);
  return s;
end $$;
-- Server quote is advisory; settlement recalculates using server time and rejects fee change.
create function public.parkai_quote(w uuid,sid uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare s public.parkai_sessions; ts timestamptz:=date_trunc('milliseconds',clock_timestamp());
begin
  if not parkai_private.is_owner(w) then raise exception 'not authorized' using errcode='42501'; end if;
  select * into strict s from public.parkai_sessions where workspace_id=w and id=sid and status='active';
  return jsonb_build_object('id',s.id,'revision',s.revision,'at',ts,'fee_paise',parkai_private.fee(s.opened_at,ts,s.rate_paise,s.grace_minutes,s.cap_paise));
end $$;
create function public.parkai_settle(w uuid,sid uuid,expected_revision bigint,expected_fee bigint)
returns public.parkai_sessions language plpgsql security definer set search_path='' as $$
declare s public.parkai_sessions; ts timestamptz; amount bigint;
begin
  if not parkai_private.is_owner(w) then raise exception 'not authorized' using errcode='42501'; end if;
  select * into strict s from public.parkai_sessions where workspace_id=w and id=sid for update;
  if s.status<>'active' or s.revision is distinct from expected_revision then raise exception 'stale session'; end if;
  ts:=date_trunc('milliseconds',clock_timestamp());
  amount:=parkai_private.fee(s.opened_at,ts,s.rate_paise,s.grace_minutes,s.cap_paise);
  if amount is distinct from expected_fee then raise exception 'fee changed; quote again'; end if;
  update public.parkai_sessions set status='exit_pending',fee_paise=amount,settled_at=ts,revision=revision+1 where id=sid and workspace_id=w returning * into s;
  insert into public.parkai_payments(workspace_id,session_id,amount_paise,method,recorded_by,recorded_at) values(w,s.id,amount,case when amount=0 then 'free' else 'cash' end,auth.uid(),ts);
  insert into public.parkai_audit(workspace_id,session_id,actor,action,revision) values(w,s.id,auth.uid(),'settlement',s.revision);
  return s;
end $$;
create function public.parkai_close(w uuid,sid uuid,expected_revision bigint)
returns public.parkai_sessions language plpgsql security definer set search_path='' as $$
declare s public.parkai_sessions; ts timestamptz;
begin
  if not parkai_private.is_owner(w) then raise exception 'not authorized' using errcode='42501'; end if;
  select * into strict s from public.parkai_sessions where workspace_id=w and id=sid for update;
  ts:=date_trunc('milliseconds',clock_timestamp());
  if s.status<>'exit_pending' or s.revision is distinct from expected_revision or ts<s.settled_at then raise exception 'stale session or invalid exit'; end if;
  update public.parkai_sessions set status='closed',closed_at=ts,revision=revision+1 where id=sid and workspace_id=w returning * into s;
  insert into public.parkai_audit(workspace_id,session_id,actor,action,revision) values(w,s.id,auth.uid(),'exit',s.revision);
  return s;
end $$;
revoke all on function public.parkai_entry(uuid,uuid,uuid,text,uuid,boolean,bigint),public.parkai_quote(uuid,uuid),public.parkai_settle(uuid,uuid,bigint,bigint),public.parkai_close(uuid,uuid,bigint) from public,anon,authenticated;
grant execute on function public.parkai_entry(uuid,uuid,uuid,text,uuid,boolean,bigint),public.parkai_quote(uuid,uuid),public.parkai_settle(uuid,uuid,bigint,bigint),public.parkai_close(uuid,uuid,bigint) to authenticated;
commit;
