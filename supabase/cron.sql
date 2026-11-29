-- Enable Cron, pg_net and Vault in Supabase Dashboard before running.
-- Replace the two values with your real Vercel production URL and CRON_SECRET.
-- Run once; if changing secrets use Vault UI rather than creating duplicate names.
select vault.create_secret('https://YOUR-PROJECT.vercel.app','np_dispatch_origin');
select vault.create_secret('REPLACE_WITH_CRON_SECRET','np_dispatch_secret');
select cron.schedule('noiplus-dispatch','* * * * *',$job$
 select net.http_post(
  url:=(select decrypted_secret from vault.decrypted_secrets where name='np_dispatch_origin')||'/api/dispatch',
  headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='np_dispatch_secret')),
  body:='{}'::jsonb,timeout_milliseconds:=30000
 ) where exists(select 1 from public.np_jobs where at<=now() and at>now()-interval '1 hour' and (status='pending' or (status='sending' and lease_until<now())));
$job$);
select cron.schedule('noiplus-cleanup','17 3 * * *',$job$
 delete from public.np_login where expires_at<now();
 delete from public.np_jobs where at<now()-interval '7 days';
$job$);
