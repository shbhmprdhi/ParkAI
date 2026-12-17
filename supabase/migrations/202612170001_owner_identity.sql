-- An administrator must bind an independently verified GitHub numeric ID.
-- Until then even an existing workspace owner has no client access.
begin;
create table parkai_private.owner_bindings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  github_id text not null unique check (github_id ~ '^[1-9][0-9]{0,19}$')
);
revoke all on parkai_private.owner_bindings from public,anon,authenticated;
alter table parkai_private.owner_bindings enable row level security;

create or replace function parkai_private.is_owner(w uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select exists(
    select 1 from public.parkai_workspaces ws
    join parkai_private.owner_bindings b on b.user_id=ws.owner_user_id
    join auth.identities i on i.user_id=b.user_id and i.provider='github' and i.provider_id=b.github_id
    where ws.id=w and b.user_id=auth.uid()
  )
$$;

-- Privileged, out-of-band setup only. An unexpected or missing identity aborts.
create function parkai_private.provision_owner(expected_github_id text, site_name text, spaces int,
                                               hourly_paise bigint) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid; w uuid; loc uuid;
begin
  select user_id into strict u from auth.identities
    where provider='github' and provider_id=expected_github_id;
  insert into parkai_private.owner_bindings values(u,expected_github_id);
  insert into public.parkai_workspaces(owner_user_id,name) values(u,'Personal') returning id into w;
  insert into public.parkai_locations(workspace_id,name,capacity)
    values(w,trim(site_name),spaces) returning id into loc;
  insert into public.parkai_tariffs(workspace_id,location_id,version,rate_paise,grace_minutes)
    values(w,loc,1,hourly_paise,0);
  return w;
end $$;
revoke all on function parkai_private.provision_owner(text,text,int,bigint) from public,anon,authenticated;
commit;
