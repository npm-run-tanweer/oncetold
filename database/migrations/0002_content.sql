-- Spaces, projects, facts and who may open them. The reasons are in
-- docs/system-design.md, section 2.
create extension if not exists pg_trgm;
create schema content;

create table content.spaces (
  id          text primary key,
  owner_id    text not null references auth."user"(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 60),
  created_at  timestamptz not null default now()
);
create unique index on content.spaces (owner_id, lower(name));

create table content.projects (
  id          text primary key,
  space_id    text not null references content.spaces(id) on delete cascade,
  description text not null default '' check (char_length(description) <= 300),
  created_at  timestamptz not null default now(),
  archived_at timestamptz,
  merged_into text references content.projects(id) on delete cascade,  -- the old id keeps working after a merge
  unique (id, space_id)
);

-- The project's name and its nicknames, one row each.
create table content.project_names (
  space_id    text not null,
  name_key    text not null,               -- the label, normalised as section 6 describes
  label       text not null check (char_length(label) between 1 and 80),
  project_id  text not null,
  is_main     boolean not null default false,
  primary key (space_id, name_key),
  foreign key (project_id, space_id) references content.projects (id, space_id)
    on update cascade on delete cascade
);
create unique index on content.project_names (project_id) where is_main;

create table content.connections (
  id           text primary key,
  person_id    text not null references auth."user"(id) on delete cascade,
  kind         text not null check (kind in ('assistant', 'session_key')),
  label        text not null check (char_length(label) between 1 and 40),  -- 'Claude'; the person can rename it
  client_id    text,                       -- assistants: the OAuth client
  key_hash     bytea unique,               -- add-on keys: SHA-256 of the key
  created_at   timestamptz not null default now(),
  last_used_at timestamptz
);

create table content.connection_spaces (
  connection_id text not null references content.connections(id) on delete cascade,
  space_id      text not null references content.spaces(id) on delete cascade,
  can_save      boolean not null default false,
  primary key (connection_id, space_id)
);

create table content.facts (
  id           text primary key,
  space_id     text not null references content.spaces(id) on delete cascade,
  project_id   text,                       -- set for facts about a project
  about_person text references auth."user"(id) on delete cascade,  -- set for facts about a person
  kind         text not null check (kind in ('background', 'status', 'decision', 'open_item', 'preference')),
  body         text not null check (char_length(body) between 1 and 500),
  body_key     text not null,              -- the body in lower case, without a final full stop
  words        text[] not null,            -- the body split into words by the service, for search
  pinned       boolean not null default false,
  saved_by     text references auth."user"(id) on delete set null,
  saved_via    text references content.connections(id) on delete set null,
  source_label text not null,              -- 'Claude', 'Website', 'Import from Grok'
  created_at   timestamptz not null default now(),
  ended_at     timestamptz,                -- empty while the fact is current
  ended_reason text check (ended_reason in ('replaced', 'done', 'not_true')),
  replaced_by  text references content.facts(id) on delete cascade,
  ended_by     text references auth."user"(id) on delete set null,
  ended_label  text,                       -- the assistant that ended it, or 'Website'
  foreign key (project_id, space_id) references content.projects (id, space_id)
    on update cascade on delete cascade,
  check ((project_id is null) <> (about_person is null)),
  check (about_person is null or kind in ('background', 'preference')),
  check ((ended_at is null) = (ended_reason is null)),
  check ((ended_reason is not distinct from 'replaced') = (replaced_by is not null))
);
create unique index facts_no_repeats
  on content.facts (space_id, coalesce(project_id, about_person), body_key) where ended_at is null;
create index on content.facts (project_id, kind, created_at desc);
create index on content.facts (replaced_by) where replaced_by is not null;

-- Pairs that looked alike when the newer fact was saved. kept_at is set when the person keeps both.
create table content.look_alikes (
  new_id  text not null references content.facts(id) on delete cascade,
  old_id  text not null references content.facts(id) on delete cascade,
  kept_at timestamptz,
  primary key (new_id, old_id)
);
create index on content.look_alikes (old_id);

create table content.activity (
  id           bigint generated always as identity primary key,
  at           timestamptz not null default now(),
  person_id    text not null references auth."user"(id) on delete cascade,
  space_id     text references content.spaces(id) on delete cascade,
  project_id   text,
  source_label text not null,
  action       text not null check (action in ('read', 'searched', 'saved', 'finished', 'created_project')),
  item_count   int not null default 0,
  outcome      text not null check (outcome in ('ok', 'refused', 'needs_choice'))
);
create index on content.activity (person_id, at desc);
