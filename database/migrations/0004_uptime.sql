-- One row for each minute in which the service was up. The status page
-- counts them. The reasons are in docs/system-design.md, section 9.
create table content.uptime_minutes (
  minute timestamptz primary key
);
alter table content.uptime_minutes enable row level security;

-- It runs for everyone, so it needs no identity. Two copies of the service may write the same minute.
create function content.record_uptime() returns void
language sql security definer set search_path = content, pg_temp as $$
  insert into uptime_minutes (minute) values (date_trunc('minute', now())) on conflict do nothing;
$$;

-- For each day in UTC: the minutes we were up, of those since the first record. The running minute isn't counted.
create function content.read_uptime(day_count integer)
returns table (day text, minutes_up integer, minutes_measured integer)
language sql stable security definer set search_path = content, pg_temp as $$
  with bounds as (
    select min(minute) at time zone 'UTC' as first_minute,
           date_trunc('minute', now()) at time zone 'UTC' as this_minute
      from uptime_minutes
  ), days as (
    select greatest(start, first_minute) as start, least(start + interval '1 day', this_minute) as finish
      from bounds, generate_series(date_trunc('day', this_minute) - (day_count - 1) * interval '1 day',
                                   this_minute, interval '1 day') as start
     where start + interval '1 day' > first_minute
  )
  select to_char(start, 'YYYY-MM-DD'),
         (select count(*)::integer from uptime_minutes
           where minute >= start at time zone 'UTC' and minute < finish at time zone 'UTC'),
         (extract(epoch from finish - start) / 60)::integer
    from days
   where finish > start
   order by start
$$;

create or replace function content.remove_old_records() returns void
language sql security definer set search_path = content, pg_temp as $$
  delete from activity where at < now() - interval '90 days';
  delete from connections
   where kind = 'session_key' and coalesce(last_used_at, created_at) < now() - interval '90 days';
  delete from uptime_minutes where minute < now() - interval '91 days';
$$;

revoke all on function content.record_uptime(), content.read_uptime(integer) from public;
grant execute on function content.record_uptime(), content.read_uptime(integer) to website;
