begin;

create schema if not exists extensions;
create extension if not exists "pgcrypto" with schema extensions;
create extension if not exists "btree_gist" with schema extensions;

create schema if not exists sm_soluciones;
comment on schema sm_soluciones is 'Espacio aislado para el sitio y la agenda de SM Soluciones';

create type sm_soluciones.publish_status as enum ('draft', 'published', 'archived');
create type sm_soluciones.appointment_status as enum ('held', 'pending_sync', 'confirmed', 'cancelled', 'completed', 'no_show');
create type sm_soluciones.admin_role as enum ('owner', 'editor', 'scheduler', 'viewer');

create table sm_soluciones.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  specialty text not null default '',
  short_quote text not null default '',
  biography text not null default '',
  experience text not null default '',
  sectors text[] not null default '{}',
  achievements text[] not null default '{}',
  photo_path text,
  linkedin_url text check (linkedin_url is null or linkedin_url ~ '^https://([a-z]+\.)?linkedin\.com/'),
  sort_order integer not null default 0,
  status sm_soluciones.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table sm_soluciones.services (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  excerpt text not null default '',
  body jsonb not null default '{}'::jsonb,
  icon_key text not null default 'target',
  image_path text,
  seo_title text,
  seo_description text,
  sort_order integer not null default 0,
  status sm_soluciones.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table sm_soluciones.industries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '',
  documented_references jsonb not null default '[]'::jsonb,
  image_path text,
  sort_order integer not null default 0,
  status sm_soluciones.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table sm_soluciones.case_studies (
  id uuid primary key default gen_random_uuid(),
  client_name text not null default 'Pendiente de validar',
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  industry_id uuid references sm_soluciones.industries(id) on delete set null,
  challenge text not null default '',
  solution text not null default '',
  execution text not null default '',
  result text not null default '',
  kpis jsonb not null default '[]'::jsonb,
  image_path text,
  is_placeholder boolean not null default true,
  validation_notes text,
  sort_order integer not null default 0,
  status sm_soluciones.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint only_validated_cases_published check (status <> 'published' or is_placeholder = false)
);

create table sm_soluciones.insights (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 4 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  excerpt text not null default '',
  body jsonb not null default '{}'::jsonb,
  image_path text,
  author_id uuid references sm_soluciones.team_members(id) on delete set null,
  category text not null check (category in ('Tendencias', 'Inteligencia artificial', 'Estrategia', 'Expansión', 'Operaciones', 'Innovación')),
  seo_title text,
  seo_description text,
  sort_order integer not null default 0,
  status sm_soluciones.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table sm_soluciones.consultants (
  id uuid primary key default gen_random_uuid(),
  team_member_id uuid references sm_soluciones.team_members(id) on delete set null,
  display_name text not null,
  email text not null,
  time_zone text not null default 'America/Mexico_City' check (time_zone = 'America/Mexico_City'),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table sm_soluciones.meeting_types (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  duration_minutes integer not null check (duration_minutes between 15 and 240),
  buffer_before_minutes integer not null default 0 check (buffer_before_minutes between 0 and 120),
  buffer_after_minutes integer not null default 15 check (buffer_after_minutes between 0 and 120),
  mode text not null default 'google_meet' check (mode in ('google_meet', 'phone', 'in_person')),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table sm_soluciones.availability_rules (
  id uuid primary key default gen_random_uuid(),
  consultant_id uuid not null references sm_soluciones.consultants(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  starts_at_local time not null,
  ends_at_local time not null,
  valid_from date,
  valid_until date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (starts_at_local < ends_at_local),
  unique (consultant_id, weekday, starts_at_local, ends_at_local)
);

create table sm_soluciones.appointments (
  id uuid primary key default gen_random_uuid(),
  meeting_type_id uuid not null references sm_soluciones.meeting_types(id),
  consultant_id uuid not null references sm_soluciones.consultants(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  contact_name text not null check (char_length(contact_name) between 2 and 120),
  company text not null check (char_length(company) between 2 and 160),
  email text not null,
  phone text not null,
  reason text not null check (char_length(reason) between 10 and 1200),
  status sm_soluciones.appointment_status not null default 'held',
  google_event_id text unique,
  google_event_url text,
  meet_url text,
  management_token_hash text not null unique,
  ip_hash text,
  idempotency_key uuid not null unique,
  cancellation_reason text,
  notification_status text not null default 'pending',
  reminder_24h_sent_at timestamptz,
  reminder_1h_sent_at timestamptz,
  synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (starts_at < ends_at),
  exclude using gist (
    consultant_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status in ('held', 'pending_sync', 'confirmed'))
);

create table sm_soluciones.appointment_status_history (
  id bigint generated always as identity primary key,
  appointment_id uuid not null references sm_soluciones.appointments(id) on delete cascade,
  previous_status sm_soluciones.appointment_status,
  new_status sm_soluciones.appointment_status not null,
  actor_id uuid references auth.users(id) on delete set null,
  reason text,
  created_at timestamptz not null default now()
);

create table sm_soluciones.contact_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  email text not null,
  phone text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved', 'spam')),
  ip_hash text,
  assigned_to uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table sm_soluciones.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table sm_soluciones.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role sm_soluciones.admin_role not null default 'viewer',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table sm_soluciones.activity_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table sm_soluciones.integration_tokens (
  id uuid primary key default gen_random_uuid(),
  consultant_id uuid not null references sm_soluciones.consultants(id) on delete cascade,
  provider text not null check (provider in ('google', 'microsoft')),
  calendar_id text not null,
  secret_ciphertext text not null,
  secret_iv text not null,
  secret_tag text not null,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (consultant_id, provider)
);

create table sm_soluciones.rate_limits (
  key_hash text not null,
  action text not null,
  window_started_at timestamptz not null,
  request_count integer not null default 1,
  primary key (key_hash, action)
);

create index team_members_status_order_idx on sm_soluciones.team_members(status, sort_order);
create index services_status_order_idx on sm_soluciones.services(status, sort_order);
create index industries_status_order_idx on sm_soluciones.industries(status, sort_order);
create index case_studies_status_order_idx on sm_soluciones.case_studies(status, sort_order);
create index insights_status_date_idx on sm_soluciones.insights(status, published_at desc);
create index appointments_consultant_start_idx on sm_soluciones.appointments(consultant_id, starts_at);
create index appointments_status_start_idx on sm_soluciones.appointments(status, starts_at);
create index contact_requests_status_created_idx on sm_soluciones.contact_requests(status, created_at desc);
create index activity_logs_created_idx on sm_soluciones.activity_logs(created_at desc);

create or replace function sm_soluciones.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'team_members','services','industries','case_studies','insights','consultants',
    'meeting_types','availability_rules','appointments','contact_requests',
    'admin_profiles','integration_tokens'
  ]
  loop
    execute format(
      'create trigger %I_set_updated_at before update on sm_soluciones.%I for each row execute function sm_soluciones.set_updated_at()',
      table_name, table_name
    );
  end loop;
end $$;

create or replace function sm_soluciones.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from sm_soluciones.admin_profiles
    where user_id = auth.uid() and is_active = true
  );
$$;

create or replace function sm_soluciones.log_appointment_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or old.status is distinct from new.status then
    insert into sm_soluciones.appointment_status_history(appointment_id, previous_status, new_status, actor_id)
    values (new.id, case when tg_op = 'UPDATE' then old.status else null end, new.status, auth.uid());
  end if;
  return new;
end;
$$;

create trigger appointments_status_history
after insert or update of status on sm_soluciones.appointments
for each row execute function sm_soluciones.log_appointment_status();

create or replace function sm_soluciones.check_rate_limit(
  p_key_hash text,
  p_action text,
  p_limit integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_row sm_soluciones.rate_limits%rowtype;
begin
  insert into sm_soluciones.rate_limits(key_hash, action, window_started_at, request_count)
  values (p_key_hash, p_action, now(), 1)
  on conflict (key_hash, action) do update
    set window_started_at = case
      when sm_soluciones.rate_limits.window_started_at < now() - make_interval(secs => p_window_seconds) then now()
      else sm_soluciones.rate_limits.window_started_at
    end,
    request_count = case
      when sm_soluciones.rate_limits.window_started_at < now() - make_interval(secs => p_window_seconds) then 1
      else sm_soluciones.rate_limits.request_count + 1
    end
  returning * into current_row;

  return current_row.request_count <= p_limit;
end;
$$;

create or replace function sm_soluciones.get_available_slots(
  p_consultant_id uuid,
  p_meeting_type_id uuid,
  p_date date,
  p_timezone text default 'America/Mexico_City'
) returns table(starts_at timestamptz, ends_at timestamptz, label text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  duration_minutes integer;
begin
  if p_timezone <> 'America/Mexico_City' then
    raise exception 'Unsupported timezone';
  end if;

  select mt.duration_minutes into duration_minutes
  from sm_soluciones.meeting_types mt
  where mt.id = p_meeting_type_id and mt.is_active = true;

  if duration_minutes is null then return; end if;

  return query
  with rules as (
    select
      (p_date + ar.starts_at_local) at time zone p_timezone as rule_start,
      (p_date + ar.ends_at_local) at time zone p_timezone as rule_end
    from sm_soluciones.availability_rules ar
    where ar.consultant_id = p_consultant_id
      and ar.is_active = true
      and ar.weekday = extract(dow from p_date)::smallint
      and (ar.valid_from is null or ar.valid_from <= p_date)
      and (ar.valid_until is null or ar.valid_until >= p_date)
  ),
  candidates as (
    select
      candidate as candidate_start,
      candidate + make_interval(mins => duration_minutes) as candidate_end
    from rules r
    cross join lateral generate_series(r.rule_start, r.rule_end - make_interval(mins => duration_minutes), interval '30 minutes') candidate
  )
  select
    c.candidate_start,
    c.candidate_end,
    to_char(c.candidate_start at time zone p_timezone, 'HH24:MI')
  from candidates c
  where c.candidate_start > now() + interval '15 minutes'
    and not exists (
      select 1 from sm_soluciones.appointments a
      where a.consultant_id = p_consultant_id
        and a.status in ('held', 'pending_sync', 'confirmed')
        and tstzrange(a.starts_at, a.ends_at, '[)') && tstzrange(c.candidate_start, c.candidate_end, '[)')
    )
  order by c.candidate_start;
end;
$$;

create or replace function sm_soluciones.create_appointment_atomic(
  p_meeting_type_id uuid,
  p_consultant_id uuid,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_contact_name text,
  p_company text,
  p_email text,
  p_phone text,
  p_reason text,
  p_management_token_hash text,
  p_ip_hash text,
  p_idempotency_key uuid
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  appointment_id uuid;
begin
  select id into appointment_id
  from sm_soluciones.appointments
  where idempotency_key = p_idempotency_key;

  if appointment_id is not null then return appointment_id; end if;

  insert into sm_soluciones.appointments(
    meeting_type_id, consultant_id, starts_at, ends_at, contact_name, company,
    email, phone, reason, management_token_hash, ip_hash, idempotency_key
  ) values (
    p_meeting_type_id, p_consultant_id, p_starts_at, p_ends_at, trim(p_contact_name), trim(p_company),
    lower(trim(p_email)), trim(p_phone), trim(p_reason), p_management_token_hash, p_ip_hash, p_idempotency_key
  ) returning id into appointment_id;

  return appointment_id;
exception
  when exclusion_violation then
    raise exception 'Slot already reserved' using errcode = '23P01';
end;
$$;

create or replace function sm_soluciones.reschedule_appointment_atomic(
  p_appointment_id uuid,
  p_starts_at timestamptz,
  p_ends_at timestamptz
) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update sm_soluciones.appointments
  set starts_at = p_starts_at,
      ends_at = p_ends_at,
      status = 'pending_sync',
      synced_at = null
  where id = p_appointment_id
    and status in ('held', 'pending_sync', 'confirmed');

  if not found then
    raise exception 'Appointment cannot be rescheduled';
  end if;
exception
  when exclusion_violation then
    raise exception 'Slot already reserved' using errcode = '23P01';
end;
$$;

alter table sm_soluciones.team_members enable row level security;
alter table sm_soluciones.services enable row level security;
alter table sm_soluciones.industries enable row level security;
alter table sm_soluciones.case_studies enable row level security;
alter table sm_soluciones.insights enable row level security;
alter table sm_soluciones.consultants enable row level security;
alter table sm_soluciones.meeting_types enable row level security;
alter table sm_soluciones.availability_rules enable row level security;
alter table sm_soluciones.appointments enable row level security;
alter table sm_soluciones.appointment_status_history enable row level security;
alter table sm_soluciones.contact_requests enable row level security;
alter table sm_soluciones.site_settings enable row level security;
alter table sm_soluciones.admin_profiles enable row level security;
alter table sm_soluciones.activity_logs enable row level security;
alter table sm_soluciones.integration_tokens enable row level security;
alter table sm_soluciones.rate_limits enable row level security;

create policy "Public reads published team" on sm_soluciones.team_members for select using (status = 'published');
create policy "Public reads published services" on sm_soluciones.services for select using (status = 'published');
create policy "Public reads published industries" on sm_soluciones.industries for select using (status = 'published');
create policy "Public reads validated published cases" on sm_soluciones.case_studies for select using (status = 'published' and is_placeholder = false);
create policy "Public reads published insights" on sm_soluciones.insights for select using (status = 'published');
create policy "Public reads public settings" on sm_soluciones.site_settings for select using (is_public = true);

create policy "Admins manage team" on sm_soluciones.team_members for all to authenticated using (sm_soluciones.is_admin()) with check (sm_soluciones.is_admin());
create policy "Admins manage services" on sm_soluciones.services for all to authenticated using (sm_soluciones.is_admin()) with check (sm_soluciones.is_admin());
create policy "Admins manage industries" on sm_soluciones.industries for all to authenticated using (sm_soluciones.is_admin()) with check (sm_soluciones.is_admin());
create policy "Admins manage cases" on sm_soluciones.case_studies for all to authenticated using (sm_soluciones.is_admin()) with check (sm_soluciones.is_admin());
create policy "Admins manage insights" on sm_soluciones.insights for all to authenticated using (sm_soluciones.is_admin()) with check (sm_soluciones.is_admin());
create policy "Admins manage consultants" on sm_soluciones.consultants for all to authenticated using (sm_soluciones.is_admin()) with check (sm_soluciones.is_admin());
create policy "Admins manage meeting types" on sm_soluciones.meeting_types for all to authenticated using (sm_soluciones.is_admin()) with check (sm_soluciones.is_admin());
create policy "Admins manage availability" on sm_soluciones.availability_rules for all to authenticated using (sm_soluciones.is_admin()) with check (sm_soluciones.is_admin());
create policy "Admins manage appointments" on sm_soluciones.appointments for all to authenticated using (sm_soluciones.is_admin()) with check (sm_soluciones.is_admin());
create policy "Admins read appointment history" on sm_soluciones.appointment_status_history for select to authenticated using (sm_soluciones.is_admin());
create policy "Admins manage contacts" on sm_soluciones.contact_requests for all to authenticated using (sm_soluciones.is_admin()) with check (sm_soluciones.is_admin());
create policy "Admins manage settings" on sm_soluciones.site_settings for all to authenticated using (sm_soluciones.is_admin()) with check (sm_soluciones.is_admin());
create policy "Admins read own profile" on sm_soluciones.admin_profiles for select to authenticated using (user_id = auth.uid() and is_active = true);
create policy "Admins read activity" on sm_soluciones.activity_logs for select to authenticated using (sm_soluciones.is_admin());

grant usage on schema sm_soluciones to anon, authenticated, service_role;
grant select on all tables in schema sm_soluciones to anon, authenticated;
grant usage, select on all sequences in schema sm_soluciones to authenticated, service_role;
grant all privileges on all tables in schema sm_soluciones to service_role;

revoke all on function sm_soluciones.check_rate_limit(text, text, integer, integer) from public, anon, authenticated;
revoke all on function sm_soluciones.get_available_slots(uuid, uuid, date, text) from public, anon, authenticated;
revoke all on function sm_soluciones.create_appointment_atomic(uuid, uuid, timestamptz, timestamptz, text, text, text, text, text, text, text, uuid) from public, anon, authenticated;
revoke all on function sm_soluciones.reschedule_appointment_atomic(uuid, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function sm_soluciones.check_rate_limit(text, text, integer, integer) to service_role;
grant execute on function sm_soluciones.get_available_slots(uuid, uuid, date, text) to service_role;
grant execute on function sm_soluciones.create_appointment_atomic(uuid, uuid, timestamptz, timestamptz, text, text, text, text, text, text, text, uuid) to service_role;
grant execute on function sm_soluciones.reschedule_appointment_atomic(uuid, timestamptz, timestamptz) to service_role;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values
  ('sm-soluciones-team', 'sm-soluciones-team', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif']),
  ('sm-soluciones-services', 'sm-soluciones-services', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif']),
  ('sm-soluciones-cases', 'sm-soluciones-cases', true, 8388608, array['image/jpeg','image/png','image/webp','image/avif']),
  ('sm-soluciones-insights', 'sm-soluciones-insights', true, 8388608, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;

create policy "SM Soluciones reads content images" on storage.objects for select
using (bucket_id in ('sm-soluciones-team', 'sm-soluciones-services', 'sm-soluciones-cases', 'sm-soluciones-insights'));

create policy "SM Soluciones admins upload images" on storage.objects for insert to authenticated
with check (bucket_id in ('sm-soluciones-team', 'sm-soluciones-services', 'sm-soluciones-cases', 'sm-soluciones-insights') and sm_soluciones.is_admin());

create policy "SM Soluciones admins update images" on storage.objects for update to authenticated
using (bucket_id in ('sm-soluciones-team', 'sm-soluciones-services', 'sm-soluciones-cases', 'sm-soluciones-insights') and sm_soluciones.is_admin())
with check (bucket_id in ('sm-soluciones-team', 'sm-soluciones-services', 'sm-soluciones-cases', 'sm-soluciones-insights') and sm_soluciones.is_admin());

create policy "SM Soluciones admins delete images" on storage.objects for delete to authenticated
using (bucket_id in ('sm-soluciones-team', 'sm-soluciones-services', 'sm-soluciones-cases', 'sm-soluciones-insights') and sm_soluciones.is_admin());

commit;
