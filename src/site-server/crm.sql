-- @hiai-gg/hiai-sdk CRM bridge (ported from webs-sdk 8eba736).
-- Install once per PostgreSQL database. No network calls inside the form transaction.
create schema if not exists webs_crm;
revoke all on schema webs_crm from public;
create table if not exists webs_crm.outbox (
 id bigint generated always as identity primary key, event_id text unique not null,
 payload jsonb, created_at timestamptz not null default now(), attempts int not null default 0,
 due timestamptz default now(), ack_at timestamptz, failure text, dead_at timestamptz
);
create index if not exists ready_forms on webs_crm.outbox(due,id) where ack_at is null;
create or replace function webs_crm.capture_row(src text, kind text, r jsonb)
returns jsonb language plpgsql set search_path=pg_catalog as $capture$
declare
 k text:=coalesce(r->>'id',r->>'user_id');
 e text:=lower(btrim(coalesce(r->>'email',r->>'contact_email',r->>'customer_email')));
 f text:=coalesce(r->>'form_id',r->>'form_type',r#>>'{payload,formType}',r->>'kind',src);
 a text:=coalesce(nullif(r->>'source',''),f);
 t text:=coalesce(r->>'created_at',r->>'consented_at',r->>'updated_at');
 u text:=r->>'unsubscribed_at';
 c text;
 v text;
 b jsonb;
begin
 if src='waitlist_subscriptions' then
   f:=case when r->>'intent' in ('owner-hi-test','owner-cutover-doi') then 'owner-test'
     when r->>'intent' ~ '^[a-zA-Z]{17,24}$' and r->>'intent' ~ '[A-Z].*[A-Z].*[A-Z]' then 'review-waitlist' else 'skills-waitlist' end;
   if r->>'site_slug' is distinct from 'skills' then return null; end if;
   if r->>'status'='confirmed' and r->>'consent_at' is not null then c:=r->>'confirmed_at'; end if;
   if r->>'status'='unsubscribed' then u:=coalesce(r->>'unsubscribed_at',r->>'updated_at',now()::text);end if;
   kind:='waitlist_joined';
 elsif src in ('newsletter_preferences','profiles') then
   execute 'select lower(trim(email)) from public."user" where id::text=$1' into e using k;
   c:=coalesce(r->>'consented_at',r->>'marketing_opt_in_at');
   if coalesce(r->>'enabled',r->>'marketing_opt_in')='false' then
     if c is null and r->>'revoked_at' is null then return null; end if;
     u:=coalesce(r->>'revoked_at',r->>'updated_at',c);
   end if;
   t:=coalesce(t,c);
 elsif kind='double' then
   if r->>'status' in ('confirmed','active','subscribed') and r->>'consent_at' is not null then c:=r->>'confirmed_at'; end if;
   kind:='lead_created';
 elsif kind='newsletter_lead' then
   if a='newsletter' and r->>'consent'='true' and r->>'consent_source' is not null then c:=r->>'consent_at'; end if;
   kind:=case when a in ('homepage','waitlist') then 'waitlist_joined' else 'lead_created' end;
 elsif kind='order' then
   if coalesce(r->>'payment_status',r->>'status','') not in ('paid','succeeded','fulfilled') then return null; end if;
   kind:='customer_created';
 end if;
 if e is null or e='' then return null; end if;
 if u is not null then kind:='newsletter_unsubscribed';
 elsif c is not null then kind:='newsletter_subscribed';
 elsif kind='preference' then return null;
 elsif kind='lead_created' and lower(f) in ('contact','contact_form') then kind:='contact_form_submitted';
 elsif kind='lead_created' and lower(f)='waitlist' then kind:='waitlist_joined'; end if;
 v:=src||':'||k||':'||kind||':'||md5(concat_ws('|',e,c,u,r->>'email_verified'));
 b:=jsonb_strip_nulls(jsonb_build_object(
   'eventId',v,'type',kind,'email',e,'externalId',k,'source',left(a,160),'formId',left(f,160),
   'originalCreatedAt',t,'name',left(coalesce(r->>'name',r->>'customer_name',r#>>'{payload,data,name}',r#>>'{payload,name}'),160),
   'phone',left(coalesce(r->>'phone',r#>>'{payload,data,phone}',r#>>'{payload,phone}'),60),
   'company',left(coalesce(r->>'business_name',r->>'company',r#>>'{payload,data,company}',r#>>'{payload,company}'),160),
   'locale',left(coalesce(r->>'locale',r->>'language',r#>>'{payload,lang}',r#>>'{payload,locale}'),20),'country',left(r->>'country',60),
   'sourceUrl',left(split_part(split_part(r->>'source_url','?',1),'#',1),500),
   'referrer',left(split_part(split_part(r->>'referrer','?',1),'#',1),500),
   'utm',(select jsonb_object_agg(key,left(value,180)) from jsonb_each_text(
       case when jsonb_typeof(r->'attribution')='object' then r->'attribution' else '{}'::jsonb end)
       where key in ('utm_source','utm_medium','utm_campaign','utm_content','utm_term')),
   'verified',r->>'email_verified','consent',c is not null and u is null,
   'consentAt',c,'consentSource',coalesce(r->>'consent_source',src),
   'consentVersion',r->>'marketing_consent_version','unsubscribedAt',u));
 return b;
end $capture$;
create or replace function webs_crm.enqueue() returns trigger language plpgsql security definer
 set search_path=pg_catalog set timezone='UTC' as $enqueue$
declare r jsonb:=to_jsonb(new); b jsonb;
begin
 if tg_op='UPDATE' and tg_table_name in ('newsletter_preferences','profiles') then
   if coalesce(r->>'enabled',r->>'marketing_opt_in')='false' and
      coalesce(to_jsonb(old)->>'enabled',to_jsonb(old)->>'marketing_opt_in')='true' then
     r:=r||jsonb_build_object('revoked_at',now());
   elsif coalesce(r->>'enabled',r->>'marketing_opt_in')='false' then return new; end if;
 end if;
 b:=webs_crm.capture_row(tg_table_name,tg_argv[0],r);
 if b is not null then
   insert into webs_crm.outbox(event_id,payload) values(b->>'eventId',b) on conflict(event_id) do nothing;
 end if;
 return new;
end $enqueue$;
revoke all on function webs_crm.enqueue() from public;
