-- Disposable CI DB only; not a Supabase migration.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to authenticated;
grant execute on function auth.uid() to authenticated;
create table auth.identities(user_id uuid references auth.users(id), provider text, provider_id text, unique(provider,provider_id));
