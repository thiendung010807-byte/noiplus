-- Run in Supabase SQL Editor once. All data tables are private by default.
create table if not exists public.np_state (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null default 1, data jsonb not null,
 updated_at timestamptz not null default now(),
 check (jsonb_typeof(data)='object' and octet_length(data::text)<3900000)
);
alter table public.np_state enable row level security;
revoke all on public.np_state from anon, authenticated;
grant select on public.np_state to authenticated;
create policy "read own data" on public.np_state for select to authenticated using (auth.uid()=user_id);
-- Atomic compare-and-swap; cannot overwrite edits from another device silently.
create or replace function public.np_save(p_revision bigint,p_data jsonb) returns bigint
language plpgsql security definer set search_path='' as $$
declare r bigint; u uuid:=auth.uid();
begin
 if u is null then raise exception 'Unauthenticated'; end if;
 if p_revision=0 then
  insert into public.np_state(user_id,data) values(u,p_data) on conflict do nothing returning revision into r;
 else
  update public.np_state set data=p_data,revision=revision+1,updated_at=now() where user_id=u and revision=p_revision returning revision into r;
 end if;
 return r;
end $$;
revoke all on function public.np_save(bigint,jsonb) from public,anon;
grant execute on function public.np_save(bigint,jsonb) to authenticated;

create table if not exists public.np_login (
 id uuid primary key, proof_hash text not null, code text, expires_at timestamptz not null
);
create table if not exists public.np_devices (
 id text primary key, user_id uuid not null references auth.users(id) on delete cascade,
 endpoint text unique not null, subscription jsonb not null, last_test timestamptz,
 updated_at timestamptz not null default now()
);
create table if not exists public.np_jobs (
 device_id text references public.np_devices(id) on delete cascade,
 id text not null, at timestamptz not null, kind text not null, body text,
 status text not null default 'pending' check(status in ('pending','sending','sent')),
 lease_until timestamptz, lease_id uuid, primary key(device_id,id)
);
create index if not exists np_due on public.np_jobs(at) where status<>'sent';
alter table public.np_login enable row level security;
alter table public.np_devices enable row level security;
alter table public.np_jobs enable row level security;
revoke all on public.np_login, public.np_devices, public.np_jobs from anon,authenticated;
grant all on public.np_login,public.np_devices,public.np_jobs to service_role;
-- Replace future shared reminders for every subscribed device; focus stays device-local.
create or replace function public.np_sync_jobs(p_user uuid,p_device text,p_jobs jsonb,p_revision bigint) returns boolean
language plpgsql security definer set search_path='' as $$
declare d record; j record; r bigint;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 select revision into r from public.np_state where user_id=p_user for share;
 if coalesce(r,0)<>p_revision then return false; end if;
 for d in select id from public.np_devices where user_id=p_user loop
  delete from public.np_jobs where device_id=d.id and status='pending' and at>now() and (kind<>'focus' or d.id=p_device);
  for j in select * from jsonb_to_recordset(p_jobs) as x(id text, at timestamptz,kind text,body text) where kind<>'focus' or d.id=p_device loop
   insert into public.np_jobs(device_id,id,at,kind,body) values(d.id,j.id,j.at,j.kind,j.body)
   on conflict(device_id,id) do update set at=excluded.at,kind=excluded.kind,body=excluded.body,status='pending',lease_until=null,lease_id=null
   where public.np_jobs.status<>'sending' and (public.np_jobs.status<>'sent' or (excluded.kind<>'digest' and public.np_jobs.at<>excluded.at));
  end loop;
 end loop;
 return true;
end $$;
revoke all on function public.np_sync_jobs(uuid,text,jsonb,bigint) from public,anon,authenticated;
grant execute on function public.np_sync_jobs(uuid,text,jsonb,bigint) to service_role;
-- Claim due jobs atomically; overlapping Vercel invocations cannot claim the same job.
create or replace function public.np_claim(p_limit integer,p_lease uuid) returns table(device_id text,id text,kind text,body text,subscription jsonb)
language sql security definer set search_path='' as $$
 with picked as (
  select j.device_id,j.id from public.np_jobs j where j.at<=now() and j.at>now()-interval '1 hour'
  and (j.status='pending' or (j.status='sending' and j.lease_until<now()))
  order by j.at limit least(greatest(p_limit,1),100) for update skip locked
 ), claimed as (
  update public.np_jobs j set status='sending',lease_until=now()+interval '2 minutes',lease_id=p_lease from picked p
  where j.device_id=p.device_id and j.id=p.id returning j.*
 ) select c.device_id,c.id,c.kind,c.body,d.subscription from claimed c join public.np_devices d on d.id=c.device_id;
$$;
revoke all on function public.np_claim(integer,uuid) from public,anon,authenticated;
grant execute on function public.np_claim(integer,uuid) to service_role;
