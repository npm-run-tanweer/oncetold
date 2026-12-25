-- Postgres checks every row a second time. The reasons are in
-- docs/system-design.md, section 3.
-- Who is asking. An assistant's connection wins over a website session.
create function content.current_person() returns text
language sql stable security definer set search_path = content, pg_temp as $$
  select case
    when coalesce(current_setting('app.connection_id', true), '') <> ''
      then (select person_id from connections where id = current_setting('app.connection_id', true))
    else nullif(current_setting('app.person_id', true), '')
  end
$$;

-- The only place that decides which spaces a request may open.
create function content.allowed_spaces(saving boolean) returns setof text
language sql stable security definer set search_path = content, pg_temp as $$
  select s.id
    from spaces s
   where s.owner_id = current_person()
     and (coalesce(current_setting('app.connection_id', true), '') = ''
          or exists (select 1 from connection_spaces cs
                      where cs.connection_id = current_setting('app.connection_id', true)
                        and cs.space_id = s.id
                        and (cs.can_save or not saving)))
$$;

-- Finds the connection for an add-on key, before the request has an identity.
create function content.connection_for_key(hash bytea) returns text
language sql stable security definer set search_path = content, pg_temp as $$
  select id from connections where kind = 'session_key' and key_hash = hash
$$;

-- The person's time zone. The connector's database user can't read the sign-in tables.
create function content.current_time_zone() returns text
language sql stable security definer set search_path = content, pg_temp as $$
  select coalesce(time_zone, 'UTC') from auth."user" where id = current_person()
$$;

-- The daily clean-up. It runs for everyone, so it needs no identity.
create function content.remove_old_records() returns void
language sql security definer set search_path = content, pg_temp as $$
  delete from activity where at < now() - interval '90 days';
  delete from connections
   where kind = 'session_key' and coalesce(last_used_at, created_at) < now() - interval '90 days';
$$;

alter table content.spaces            enable row level security;
alter table content.projects          enable row level security;
alter table content.project_names     enable row level security;
alter table content.connections       enable row level security;
alter table content.connection_spaces enable row level security;
alter table content.facts             enable row level security;
alter table content.look_alikes       enable row level security;
alter table content.activity          enable row level security;

-- The second half lets the website read back a space it has just added.
create policy by_space on content.spaces
  using (id in (select content.allowed_spaces(false))
         or (owner_id = (select content.current_person())
             and coalesce(current_setting('app.connection_id', true), '') = ''))
  with check (owner_id = (select content.current_person()));
create policy removal on content.spaces as restrictive for delete
  using (owner_id = (select content.current_person()));

create policy by_space on content.projects
  using (space_id in (select content.allowed_spaces(false)))
  with check (space_id in (select content.allowed_spaces(true)));
create policy removal on content.projects as restrictive for delete
  using (space_id in (select content.allowed_spaces(true)));

create policy by_space on content.project_names
  using (space_id in (select content.allowed_spaces(false)))
  with check (space_id in (select content.allowed_spaces(true)));
create policy removal on content.project_names as restrictive for delete
  using (space_id in (select content.allowed_spaces(true)));

create policy by_space on content.facts
  using (space_id in (select content.allowed_spaces(false))
         and (about_person is null or about_person = (select content.current_person())))
  with check (space_id in (select content.allowed_spaces(true))
         and (about_person is null or about_person = (select content.current_person())));
create policy removal on content.facts as restrictive for delete
  using (space_id in (select content.allowed_spaces(true)));

-- A pair is visible to whoever can see both facts.
create policy by_fact on content.look_alikes
  using (exists (select 1 from content.facts f where f.id = new_id)
         and exists (select 1 from content.facts f where f.id = old_id))
  with check (exists (select 1 from content.facts f
                       where f.id = new_id and f.space_id in (select content.allowed_spaces(true)))
         and exists (select 1 from content.facts f where f.id = old_id));

-- A connection sees only itself. The website sees all of the person's connections.
create policy own on content.connections
  using (person_id = (select content.current_person())
         and id = coalesce(nullif(current_setting('app.connection_id', true), ''), id));
create policy own on content.connection_spaces
  using (connection_id in (select id from content.connections))
  with check (connection_id in (select id from content.connections)
              and space_id in (select content.allowed_spaces(can_save)));
create policy own on content.activity
  using (person_id = (select content.current_person()))
  with check (person_id = (select content.current_person()));

-- Two database users. The one behind the connector can't delete or rewrite facts.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'connector') then
    create role connector nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'website') then
    create role website nologin;
  end if;
end
$$;
revoke all on all functions in schema content from public;
grant usage on schema content to connector, website;
grant execute on function content.current_person(), content.allowed_spaces(boolean) to connector, website;
grant execute on function content.current_time_zone() to connector, website;
grant execute on function content.connection_for_key(bytea) to connector;
grant execute on function content.remove_old_records() to website;

grant select on content.spaces, content.connections, content.connection_spaces to connector;
grant update (last_used_at) on content.connections to connector;
grant select, insert on content.projects, content.project_names, content.facts to connector;
grant update (ended_at, ended_reason, replaced_by, ended_by, ended_label, pinned) on content.facts to connector;
grant select, insert on content.look_alikes to connector;
grant insert on content.activity to connector;

grant select, insert, update, delete on content.spaces, content.projects, content.project_names,
  content.connections, content.connection_spaces, content.facts, content.look_alikes to website;
grant select, insert on content.activity to website;
