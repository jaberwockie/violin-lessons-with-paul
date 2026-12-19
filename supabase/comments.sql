create table if not exists public.blog_comments (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  name text not null check (char_length(name) between 1 and 80),
  email text check (char_length(email) <= 254),
  body text not null check (char_length(body) between 5 and 2000),
  parent_id uuid references public.blog_comments(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  visitor_hash text not null,
  created_at timestamptz not null default now(),
  notified_at timestamptz
);

alter table public.blog_comments enable row level security;
revoke all on public.blog_comments from anon, authenticated;
grant select, insert, update on public.blog_comments to service_role;
create index if not exists blog_comments_slug_status on public.blog_comments (slug, status, created_at);
create index if not exists blog_comments_rate on public.blog_comments (visitor_hash, created_at);

create or replace function public.submit_blog_comment(
  p_slug text, p_name text, p_email text, p_body text, p_parent uuid, p_visitor text
) returns uuid language plpgsql security invoker set search_path = public as $$
declare
  new_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_visitor, 0));
  if (select count(*) from blog_comments where visitor_hash = p_visitor
      and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'RATE_LIMIT';
  end if;
  if p_parent is not null and not exists (
    select 1 from blog_comments
    where id = p_parent and slug = p_slug and status = 'approved' and parent_id is null
  ) then
    raise exception 'INVALID_PARENT';
  end if;
  insert into blog_comments (slug, name, email, body, parent_id, visitor_hash)
  values (p_slug, p_name, p_email, p_body, p_parent, p_visitor)
  returning id into new_id;
  return new_id;
end;
$$;
revoke all on function public.submit_blog_comment(text, text, text, text, uuid, text) from public, anon, authenticated;
grant execute on function public.submit_blog_comment(text, text, text, text, uuid, text) to service_role;

create or replace function public.moderate_blog_comment(p_id uuid, p_status text)
returns void language plpgsql security invoker set search_path = public as $$
declare
  target_parent uuid;
begin
  select parent_id into target_parent from blog_comments where id = p_id;
  if p_status not in ('approved', 'rejected') then
    raise exception 'INVALID_STATUS';
  end if;
  if target_parent is not null then
    perform 1 from blog_comments where id = target_parent for update;
    if p_status = 'approved' and not exists (
      select 1 from blog_comments where id = target_parent and status = 'approved'
    ) then
      raise exception 'PARENT_NOT_APPROVED';
    end if;
  end if;
  update blog_comments set status = p_status where id = p_id;
  if p_status = 'rejected' then
    update blog_comments set status = 'rejected' where parent_id = p_id;
  end if;
end;
$$;
revoke all on function public.moderate_blog_comment(uuid, text) from public, anon, authenticated;
grant execute on function public.moderate_blog_comment(uuid, text) to service_role;
