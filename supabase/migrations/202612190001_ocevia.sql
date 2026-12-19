begin;
create table public.ocevia_users(id text primary key, name text not null, discord text unique, suspended boolean default false not null);
create table public.ocevia_admins(id text primary key);
create table public.ocevia_groups(
 id text primary key, owner text references public.ocevia_users not null,
 name text not null, plan int default 0 not null check(plan between 0 and 2),
 expires timestamptz, suspended boolean default false not null, disabled text[] default '{}' not null,
 guild text unique, secret text, version bigint not null default 0,
 state jsonb not null, updated timestamptz default now() not null);
create table public.ocevia_audit(id bigint generated always as identity primary key, created timestamptz default now(), actor text, action text, target text);
create table public.ocevia_locks(id text primary key, created timestamptz default now());
alter table public.ocevia_users enable row level security;
alter table public.ocevia_admins enable row level security;
alter table public.ocevia_groups enable row level security;
alter table public.ocevia_audit enable row level security;
alter table public.ocevia_locks enable row level security;
revoke all on public.ocevia_users,public.ocevia_admins,public.ocevia_groups,public.ocevia_audit,public.ocevia_locks from anon,authenticated;
grant all on public.ocevia_users,public.ocevia_admins,public.ocevia_groups,public.ocevia_audit,public.ocevia_locks to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('ocevia-evidence','ocevia-evidence',false,4194304,array['image/jpeg','image/png','image/webp']);
create table public.ocevia_inbox(
 id bigint generated always as identity primary key,
 created timestamptz default now() not null,
 actor text not null, topic text not null, body text not null,
 email text not null, resolved boolean default false not null,
 minute bigint not null, unique(actor,minute));
alter table public.ocevia_inbox enable row level security;
revoke all on public.ocevia_inbox from anon,authenticated;
grant all on public.ocevia_inbox to service_role;
commit;
