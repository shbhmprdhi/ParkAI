\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
insert into auth.identities select id,'github',right(id::text,1) from auth.users;
insert into parkai_private.owner_bindings select user_id,provider_id from auth.identities;
insert into public.parkai_workspaces(id,owner_user_id,name) values ('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001','Synthetic A'),('10000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000002','Synthetic B');
insert into public.parkai_locations(id,workspace_id,name,capacity) values ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Demo lot',2);
insert into public.parkai_tariffs(id,workspace_id,location_id,version,rate_paise,grace_minutes) values ('30000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001',1,0,0);
do $$ begin
  if parkai_private.fee('2026-12-01 00:00Z','2026-12-01 02:30Z',3000,0,null)<>9000 then raise exception 'fee parity failed'; end if;
  if parkai_private.fee('2026-12-01 00:00Z','2026-12-01 00:10Z',3000,10,null)<>0 then raise exception 'grace boundary failed'; end if;
  if parkai_private.fee('2026-12-01 00:00Z','2026-12-01 02:30Z',3000,0,5000)<>5000 then raise exception 'cap failed'; end if;
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $$ declare w uuid:='10000000-0000-4000-8000-000000000001'; loc uuid:='20000000-0000-4000-8000-000000000001'; tariff uuid:='30000000-0000-4000-8000-000000000001'; sid uuid:='40000000-0000-4000-8000-000000000001'; s public.parkai_sessions; begin
  if (select count(*) from public.parkai_workspaces)<>1 then raise exception 'workspace RLS failure'; end if;
  begin insert into public.parkai_workspaces(owner_user_id,name) values(auth.uid(),'Forbidden'); raise exception 'direct write allowed'; exception when insufficient_privilege then null; end;
  s:=public.parkai_entry(w,loc,sid,'DEMO-001',tariff,true,1);
  if s.status<>'active' then raise exception 'entry failed'; end if;
  perform public.parkai_entry(w,loc,sid,'DEMO-001',tariff,true,1);
  if (select count(*) from public.parkai_sessions)<>1 then raise exception 'entry retry duplicated'; end if;
  begin perform public.parkai_entry(w,loc,'40000000-0000-4000-8000-000000000002','DEMO-001',tariff,true,1); raise exception 'duplicate accepted'; exception when unique_violation then null; end;
  if (public.parkai_quote(w,sid)->>'fee_paise')::bigint<>0 then raise exception 'quote mismatch'; end if;
  s:=public.parkai_settle(w,sid,1,0);
  if s.status<>'exit_pending' or s.revision<>2 then raise exception 'settlement failed'; end if;
  begin perform public.parkai_settle(w,sid,1,0); raise exception 'double settlement allowed'; exception when raise_exception then if sqlerrm<>'stale session' then raise; end if; end;
  s:=public.parkai_close(w,sid,2);
  if s.status<>'closed' or s.revision<>3 then raise exception 'exit failed'; end if;
  if (select count(*) from public.parkai_payments)<>1 or (select count(*) from public.parkai_audit)<>3 then raise exception 'ledger/audit failure'; end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
do $$ begin
  if (select count(*) from public.parkai_sessions)<>0 or (select count(*) from public.parkai_payments)<>0 or (select count(*) from public.parkai_audit)<>0 then raise exception 'cross-workspace data exposed'; end if;
  begin perform public.parkai_quote('10000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000001'); raise exception 'outsider RPC allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set role anon;
do $$ begin
  begin perform count(*) from public.parkai_sessions; raise exception 'anonymous read allowed'; exception when insufficient_privilege then null; end;
  begin perform public.parkai_quote('10000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000001'); raise exception 'anonymous RPC allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select 'ParkAI disposable PostgreSQL RLS and transaction checks passed' as result;
insert into auth.users values ('00000000-0000-4000-8000-000000000003');
insert into auth.identities values ('00000000-0000-4000-8000-000000000003','github','3');
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',false);
do $$ begin
  if exists(select from public.parkai_workspaces) then raise exception 'unbound user can read'; end if;
  begin perform parkai_private.provision_owner('3','Test',4,3000);
    raise exception 'self provisioning allowed'; exception when insufficient_privilege then null; end;
  begin perform count(*) from parkai_private.owner_bindings;
    raise exception 'bindings readable'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select parkai_private.provision_owner('3','Test',4,3000);
set role authenticated;
do $$ begin
  if (select count(*) from public.parkai_locations)<>1 or (select count(*) from public.parkai_tariffs)<>1
    then raise exception 'bootstrap failed'; end if;
end $$;
reset role;
update auth.identities set provider_id='33' where provider_id='3';
set role authenticated;
do $$ begin
  if exists(select from public.parkai_workspaces) then raise exception 'wrong provider identity allowed'; end if;
end $$;
reset role;
