-- =====================================================
-- 마이그레이션: 환승안내소 게시판
-- 기획: docs/marketing/content/transferdesk-community-plan.md
-- 새 테이블과 함수만 더한다. 있는 테이블의 구조와 정책은 바꾸지 않는다.
--   예외 하나: community_join 이 갓 만든 계정의 profiles.lead_source 를 'community' 로 채운다(비어 있을 때만).
-- 원칙: 테이블은 anon/authenticated 에게 아무 권한도 주지 않는다. 읽기와 쓰기는 모두 아래 함수로만 한다.
--   그래서 계정 번호(user_id)와 숨긴 글의 본문은 어떤 요청으로도 밖에 나가지 않는다.
-- 적용: 2026-12-16 운영 DB(대표 승인).
-- =====================================================

create table public.community_profiles (
  id uuid primary key default gen_random_uuid(),
  -- 그만두거나 계정이 지워지면 비워진다. 비면 별명도 함께 지운다(아래 트리거).
  user_id uuid unique references auth.users(id) on delete set null,
  nickname text,
  nickname_changed_at timestamptz,
  is_operator boolean not null default false,
  rules_version text not null,
  agreed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint community_nickname_shape check (nickname is null or nickname ~ '^[가-힣A-Za-z0-9]{2,12}$')
);
create unique index community_profiles_nickname_key on public.community_profiles (lower(nickname));

-- 이용 제한은 프로필과 따로 둔다. 그만두고 다시 들어와도 제한이 남아야 한다.
create table public.community_restrictions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  until timestamptz not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table public.community_posts (
  id bigint generated always as identity primary key,
  author_id uuid not null references public.community_profiles(id),
  tag text not null check (tag in ('military', 'work', 'campus', 'credit', 'retry')),
  title text not null check (char_length(title) <= 60),
  body text not null check (char_length(body) <= 5000),
  status text not null default 'visible' check (status in ('visible', 'hidden', 'blocked', 'deleted')),
  status_reason text,
  blocked_until timestamptz,
  cleared_at timestamptz,
  created_at timestamptz not null default now(),
  edited_at timestamptz
);
create index community_posts_list_idx on public.community_posts (created_at desc, id desc) where status in ('visible', 'blocked');
create index community_posts_author_idx on public.community_posts (author_id, created_at desc);

create table public.community_comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.community_posts(id) on delete cascade,
  author_id uuid not null references public.community_profiles(id),
  body text not null check (char_length(body) <= 1000),
  status text not null default 'visible' check (status in ('visible', 'hidden', 'blocked', 'deleted')),
  status_reason text,
  blocked_until timestamptz,
  cleared_at timestamptz,
  created_at timestamptz not null default now()
);
create index community_comments_post_idx on public.community_comments (post_id, id);
create index community_comments_author_idx on public.community_comments (author_id, created_at desc);

create table public.community_reports (
  id bigint generated always as identity primary key,
  target_kind text not null check (target_kind in ('post', 'comment')),
  target_id bigint not null,
  reporter_id uuid not null references public.community_profiles(id),
  reason text not null check (reason in ('ad', 'abuse', 'privacy', 'false', 'other')),
  detail text check (char_length(detail) <= 500),
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (target_kind, target_id, reporter_id)
);
create index community_reports_open_idx on public.community_reports (target_kind, target_id) where resolved_at is null;

-- 운영자가 한 일. 함수는 더하기만 하고, 트리거가 고치기와 지우기를 막는다.
create table public.community_actions (
  id bigint generated always as identity primary key,
  operator_user_id uuid,
  target_kind text not null check (target_kind in ('post', 'comment')),
  target_id bigint not null,
  action text not null check (action in ('auto_hide', 'hide', 'block', 'restore', 'restrict', 'unrestrict')),
  reason text not null,
  until timestamptz,
  created_at timestamptz not null default now()
);

alter table public.community_profiles enable row level security;
alter table public.community_restrictions enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.community_reports enable row level security;
alter table public.community_actions enable row level security;
revoke all on public.community_profiles, public.community_restrictions, public.community_posts,
  public.community_comments, public.community_reports, public.community_actions from anon, authenticated;

create function public.community_forget_nickname() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.user_id is null then new.nickname := null; end if;
  return new;
end $$;
create trigger community_profiles_forget before insert or update on public.community_profiles
  for each row execute function public.community_forget_nickname();

create function public.community_actions_append_only() returns trigger
language plpgsql set search_path = '' as $$
begin raise exception 'community_actions is append-only'; end $$;
create trigger community_actions_keep before update or delete on public.community_actions
  for each row execute function public.community_actions_append_only();

-- ---------- 안에서만 쓰는 함수 ----------

-- 임시조치는 끝나는 날이 지나면 저절로 풀린 것으로 본다.
create function public.community_effective(p_status text, p_until timestamptz) returns text
language sql stable set search_path = '' as $$
  select case when p_status = 'blocked' and p_until <= now() then 'visible' else p_status end
$$;

create function public.community_is_operator() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where user_id = auth.uid() and role = 'admin')
$$;

-- 쓸 수 있는 사람의 프로필을 잠그고 돌려준다. 잠그기 때문에 동시에 보낸 요청도 도배 제한을 넘지 못한다.
create function public.community_writer() returns public.community_profiles
language plpgsql security definer set search_path = '' as $$
declare me public.community_profiles; v_until timestamptz;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  select * into me from public.community_profiles where user_id = auth.uid() for update;
  if not found then raise exception 'join_required'; end if;
  select until into v_until from public.community_restrictions where user_id = auth.uid() and until > now();
  if found then raise exception 'restricted'; end if;
  return me;
end $$;

create function public.community_check_nickname(p_nickname text) returns text
language plpgsql security definer set search_path = '' as $$
declare v text := btrim(coalesce(p_nickname, ''));
begin
  if v !~ '^[가-힣A-Za-z0-9]{2,12}$' then raise exception 'nickname_shape'; end if;
  if not public.community_is_operator() and lower(v) ~ '(운영자|관리자|환승안내소|편입안내소|노베이스|환승수학|nobase|admin|transferdesk|떠난이용자)' then
    raise exception 'nickname_reserved';
  end if;
  return v;
end $$;

-- 글이나 댓글 하나의 상태를 바꾸는 유일한 길.
create function public.community_set_status(p_kind text, p_id bigint, p_status text, p_reason text, p_until timestamptz, p_cleared boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_kind = 'post' then
    update public.community_posts set status = p_status, status_reason = p_reason, blocked_until = p_until,
      cleared_at = case when p_cleared then now() else cleared_at end where id = p_id and status <> 'deleted';
  else
    update public.community_comments set status = p_status, status_reason = p_reason, blocked_until = p_until,
      cleared_at = case when p_cleared then now() else cleared_at end where id = p_id and status <> 'deleted';
  end if;
  if not found then raise exception 'not_found'; end if;
end $$;

-- 글쓴이가 지운 글의 내용을 비운다. 처리하지 않은 신고가 있으면 확인이 끝날 때까지 남긴다.
create function public.community_wipe_deleted() returns void
language sql security definer set search_path = '' as $$
  update public.community_posts t set title = '', body = '' where t.status = 'deleted' and (t.title <> '' or t.body <> '')
    and not exists (select 1 from public.community_reports r where r.target_kind = 'post' and r.target_id = t.id and r.resolved_at is null);
  update public.community_comments t set body = '' where t.status = 'deleted' and t.body <> ''
    and not exists (select 1 from public.community_reports r where r.target_kind = 'comment' and r.target_id = t.id and r.resolved_at is null);
$$;

-- ---------- 누구나 읽기 ----------

create function public.community_list(p_tag text default null, p_page integer default 1, p_size integer default 20)
returns table (id bigint, tag text, title text, nickname text, is_operator boolean, created_at timestamptz, comments bigint, total bigint)
language sql stable security definer set search_path = '' as $$
  select p.id, p.tag, p.title, a.nickname, a.is_operator, p.created_at,
    (select count(*) from public.community_comments c where c.post_id = p.id and public.community_effective(c.status, c.blocked_until) = 'visible'),
    count(*) over ()
  from public.community_posts p join public.community_profiles a on a.id = p.author_id
  where public.community_effective(p.status, p.blocked_until) = 'visible' and (p_tag is null or p.tag = p_tag)
  order by p.created_at desc, p.id desc
  limit least(greatest(p_size, 1), 50) offset (least(greatest(p_page, 1), 10000) - 1) * least(greatest(p_size, 1), 50)
$$;

-- 숨긴 글은 제목과 본문 대신 까닭만 준다.
create function public.community_post(p_id bigint)
returns table (id bigint, tag text, title text, body text, status text, status_reason text, nickname text, is_operator boolean,
  created_at timestamptz, edited_at timestamptz, mine boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, p.tag,
    case when s.now_status = 'visible' then p.title end,
    case when s.now_status = 'visible' then p.body end,
    s.now_status, case when s.now_status = 'visible' then null else p.status_reason end,
    a.nickname, a.is_operator, p.created_at, p.edited_at, coalesce(a.user_id = auth.uid(), false)
  from public.community_posts p join public.community_profiles a on a.id = p.author_id
    cross join lateral (select public.community_effective(p.status, p.blocked_until) as now_status) s
  where p.id = p_id and p.status <> 'deleted'
$$;

create function public.community_comments_of(p_post_id bigint)
returns table (id bigint, body text, status text, status_reason text, nickname text, is_operator boolean, created_at timestamptz, mine boolean)
language sql stable security definer set search_path = '' as $$
  select c.id, case when s.now_status = 'visible' then c.body end, s.now_status,
    case when s.now_status = 'visible' then null else c.status_reason end,
    a.nickname, a.is_operator, c.created_at, coalesce(a.user_id = auth.uid(), false)
  from public.community_comments c
    join public.community_posts p on p.id = c.post_id
    join public.community_profiles a on a.id = c.author_id
    cross join lateral (select public.community_effective(c.status, c.blocked_until) as now_status) s
  where c.post_id = p_post_id and c.status <> 'deleted' and public.community_effective(p.status, p.blocked_until) = 'visible'
  order by c.id limit 500
$$;

-- ---------- 로그인한 사람 ----------

create function public.community_me()
returns table (nickname text, is_operator boolean, nickname_free_at timestamptz, restricted_until timestamptz, restricted_reason text, rules_version text)
language sql stable security definer set search_path = '' as $$
  select a.nickname, a.is_operator, a.nickname_changed_at + interval '30 days', r.until, r.reason, a.rules_version
  from public.community_profiles a
    left join public.community_restrictions r on r.user_id = a.user_id and r.until > now()
  where a.user_id = auth.uid()
$$;

create function public.community_join(p_nickname text, p_rules_version text, p_agreed boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_nickname text;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  if p_agreed is not true or coalesce(p_rules_version, '') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'agree_required'; end if;
  v_nickname := public.community_check_nickname(p_nickname);
  begin
    insert into public.community_profiles (user_id, nickname, is_operator, rules_version)
    values (auth.uid(), v_nickname, public.community_is_operator(), p_rules_version);
  exception when unique_violation then
    if exists (select 1 from public.community_profiles where user_id = auth.uid()) then raise exception 'already_joined'; end if;
    raise exception 'nickname_taken';
  end;
  update public.profiles set lead_source = 'community'
    where user_id = auth.uid() and lead_source is null and created_at > now() - interval '1 hour';
end $$;

create function public.community_rename(p_nickname text) returns void
language plpgsql security definer set search_path = '' as $$
declare me public.community_profiles := public.community_writer(); v_nickname text;
begin
  if me.nickname_changed_at > now() - interval '30 days' then raise exception 'nickname_wait'; end if;
  v_nickname := public.community_check_nickname(p_nickname);
  update public.community_profiles set nickname = v_nickname, nickname_changed_at = now() where id = me.id;
exception when unique_violation then raise exception 'nickname_taken';
end $$;

create function public.community_write_post(p_tag text, p_title text, p_body text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare me public.community_profiles := public.community_writer(); v_id bigint;
  v_title text := regexp_replace(btrim(coalesce(p_title, '')), '\s+', ' ', 'g'); v_body text := btrim(coalesce(p_body, ''), E' \t\r\n');
begin
  if char_length(v_title) not between 2 and 60 then raise exception 'title_length'; end if;
  if char_length(v_body) not between 5 and 5000 then raise exception 'body_length'; end if;
  if coalesce(p_tag, '') not in ('military', 'work', 'campus', 'credit', 'retry') then raise exception 'tag_required'; end if;
  if not me.is_operator then
    if exists (select 1 from public.community_posts where author_id = me.id and created_at > now() - interval '10 minutes') then raise exception 'post_wait'; end if;
    if (select count(*) from public.community_posts where author_id = me.id and created_at > now() - interval '1 day') >= 5 then raise exception 'post_daily'; end if;
  end if;
  insert into public.community_posts (author_id, tag, title, body) values (me.id, p_tag, v_title, v_body) returning id into v_id;
  return v_id;
end $$;

create function public.community_edit_post(p_id bigint, p_tag text, p_title text, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare me public.community_profiles := public.community_writer();
  v_title text := regexp_replace(btrim(coalesce(p_title, '')), '\s+', ' ', 'g'); v_body text := btrim(coalesce(p_body, ''), E' \t\r\n');
begin
  if char_length(v_title) not between 2 and 60 then raise exception 'title_length'; end if;
  if char_length(v_body) not between 5 and 5000 then raise exception 'body_length'; end if;
  if coalesce(p_tag, '') not in ('military', 'work', 'campus', 'credit', 'retry') then raise exception 'tag_required'; end if;
  -- 숨긴 글은 고쳐서 되살릴 수 없다.
  update public.community_posts set tag = p_tag, title = v_title, body = v_body, edited_at = now()
    where id = p_id and author_id = me.id and public.community_effective(status, blocked_until) = 'visible';
  if not found then raise exception 'not_found'; end if;
end $$;

create function public.community_write_comment(p_post_id bigint, p_body text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare me public.community_profiles := public.community_writer(); v_id bigint; v_body text := btrim(coalesce(p_body, ''), E' \t\r\n');
begin
  if char_length(v_body) not between 1 and 1000 then raise exception 'comment_length'; end if;
  if not exists (select 1 from public.community_posts where id = p_post_id and public.community_effective(status, blocked_until) = 'visible') then raise exception 'not_found'; end if;
  if not me.is_operator and exists (select 1 from public.community_comments where author_id = me.id and created_at > now() - interval '20 seconds') then raise exception 'comment_wait'; end if;
  insert into public.community_comments (post_id, author_id, body) values (p_post_id, me.id, v_body) returning id into v_id;
  return v_id;
end $$;

-- 지우기는 이용이 제한된 사람도 할 수 있다.
create function public.community_delete(p_kind text, p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid;
begin
  select id into v_me from public.community_profiles where user_id = auth.uid();
  if v_me is null then raise exception 'login_required'; end if;
  if p_kind = 'post' then
    update public.community_posts set status = 'deleted' where id = p_id and author_id = v_me and status <> 'deleted';
  elsif p_kind = 'comment' then
    update public.community_comments set status = 'deleted' where id = p_id and author_id = v_me and status <> 'deleted';
  else raise exception 'not_found';
  end if;
  if not found then raise exception 'not_found'; end if;
  perform public.community_wipe_deleted();
end $$;

create function public.community_report(p_kind text, p_id bigint, p_reason text, p_detail text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare me public.community_profiles := public.community_writer(); v_author uuid; v_operator boolean; v_cleared timestamptz; v_status text; v_open integer;
begin
  if coalesce(p_reason, '') not in ('ad', 'abuse', 'privacy', 'false', 'other') then raise exception 'reason_required'; end if;
  if char_length(coalesce(p_detail, '')) > 500 then raise exception 'detail_length'; end if;
  -- 대상 줄을 잠가, 동시에 들어온 신고가 저절로 숨기는 수를 놓치지 않게 한다.
  if p_kind = 'post' then
    select author_id, cleared_at, public.community_effective(status, blocked_until) into v_author, v_cleared, v_status
      from public.community_posts where id = p_id for update;
  elsif p_kind = 'comment' then
    select author_id, cleared_at, public.community_effective(status, blocked_until) into v_author, v_cleared, v_status
      from public.community_comments where id = p_id for update;
  end if;
  if v_author is null or v_status <> 'visible' then raise exception 'not_found'; end if;
  if v_author = me.id then raise exception 'own_item'; end if;
  if (select count(*) from public.community_reports where reporter_id = me.id and created_at > now() - interval '1 day') >= 10 then raise exception 'report_daily'; end if;
  begin
    insert into public.community_reports (target_kind, target_id, reporter_id, reason, detail)
    values (p_kind, p_id, me.id, p_reason, nullif(btrim(coalesce(p_detail, '')), ''));
  exception when unique_violation then raise exception 'already_reported';
  end;
  -- 운영자가 보고 되돌린 글과 운영자가 쓴 글은 신고만으로 숨기지 않는다.
  select is_operator into v_operator from public.community_profiles where id = v_author;
  if v_cleared is not null or v_operator then return; end if;
  select count(*) into v_open from public.community_reports where target_kind = p_kind and target_id = p_id and resolved_at is null;
  if p_reason = 'privacy' or v_open >= 3 then
    perform public.community_set_status(p_kind, p_id, 'hidden', '신고가 들어와 운영자가 확인하고 있습니다', null, false);
    insert into public.community_actions (target_kind, target_id, action, reason)
      values (p_kind, p_id, 'auto_hide', case when p_reason = 'privacy' then '개인정보 신고' else '신고 3건' end);
  end if;
end $$;

-- 내 글과 댓글. 숨겨진 것도 까닭과 함께 본인에게는 보여 준다.
create function public.community_my_items()
returns table (kind text, id bigint, post_id bigint, text text, status text, status_reason text, blocked_until timestamptz, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select * from (
    select 'post', p.id, p.id, p.title, public.community_effective(p.status, p.blocked_until), p.status_reason, p.blocked_until, p.created_at
      from public.community_posts p join public.community_profiles a on a.id = p.author_id
      where a.user_id = auth.uid() and p.status <> 'deleted'
    union all
    select 'comment', c.id, c.post_id, left(c.body, 80), public.community_effective(c.status, c.blocked_until), c.status_reason, c.blocked_until, c.created_at
      from public.community_comments c join public.community_profiles a on a.id = c.author_id
      where a.user_id = auth.uid() and c.status <> 'deleted'
  ) mine order by 8 desc limit 100
$$;

-- 게시판 이용 그만두기. 다시 시작하면 하루 동안 쓸 수 없게 해, 그만두기로 도배 제한을 피하지 못하게 한다.
create function public.community_leave(p_delete boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid;
begin
  select id into v_me from public.community_profiles where user_id = auth.uid() for update;
  if v_me is null then raise exception 'login_required'; end if;
  if p_delete is distinct from false then
    update public.community_posts set status = 'deleted' where author_id = v_me;
    update public.community_comments set status = 'deleted' where author_id = v_me;
    perform public.community_wipe_deleted();
  end if;
  insert into public.community_restrictions (user_id, until, reason) values (auth.uid(), now() + interval '1 day', '그만둔 뒤 하루가 지나지 않았습니다')
    on conflict (user_id) do update set until = excluded.until, reason = excluded.reason
      where public.community_restrictions.until < excluded.until;
  update public.community_profiles set user_id = null where id = v_me;
end $$;

-- ---------- 운영자 ----------

create function public.community_admin_queue()
returns table (kind text, id bigint, post_id bigint, title text, body text, status text, status_reason text, blocked_until timestamptz,
  nickname text, restricted_until timestamptz, created_at timestamptz, reports jsonb)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.community_is_operator() then raise exception 'operator_only'; end if;
  return query
  with items as (
    select 'post'::text as kind, p.id, p.id as post_id, p.title, p.body, p.status, p.status_reason, p.blocked_until, p.author_id, p.created_at from public.community_posts p
    union all
    select 'comment'::text, c.id, c.post_id, null::text, c.body, c.status, c.status_reason, c.blocked_until, c.author_id, c.created_at from public.community_comments c
  ), open_reports as (
    select r.target_kind, r.target_id, min(r.created_at) as first_at,
      jsonb_agg(jsonb_build_object('reason', r.reason, 'detail', r.detail, 'at', r.created_at) order by r.id) as list
    from public.community_reports r where r.resolved_at is null group by 1, 2
  )
  select i.kind, i.id, i.post_id, i.title, i.body, public.community_effective(i.status, i.blocked_until), i.status_reason, i.blocked_until,
    a.nickname, x.until, i.created_at, coalesce(o.list, '[]'::jsonb)
  from items i join public.community_profiles a on a.id = i.author_id
    left join public.community_restrictions x on x.user_id = a.user_id and x.until > now()
    left join open_reports o on o.target_kind = i.kind and o.target_id = i.id
  where o.target_id is not null or i.status in ('hidden', 'blocked')
  order by (o.target_id is null), o.first_at, i.created_at desc limit 200;
end $$;

create function public.community_admin_act(p_kind text, p_id bigint, p_action text, p_reason text, p_days integer default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_reason text := btrim(coalesce(p_reason, '')); v_until timestamptz; v_user uuid;
begin
  if not public.community_is_operator() then raise exception 'operator_only'; end if;
  if coalesce(p_kind, '') not in ('post', 'comment') then raise exception 'not_found'; end if;
  if char_length(v_reason) not between 2 and 200 then raise exception 'reason_required'; end if;
  if p_action = 'hide' then
    perform public.community_set_status(p_kind, p_id, 'hidden', v_reason, null, false);
  elsif p_action = 'block' then
    -- 정보통신망법 제44조의2 제4항: 임시조치는 30일 이내.
    v_until := now() + make_interval(days => least(greatest(coalesce(p_days, 30), 1), 30));
    perform public.community_set_status(p_kind, p_id, 'blocked', v_reason, v_until, false);
  elsif p_action = 'restore' then
    perform public.community_set_status(p_kind, p_id, 'visible', null, null, true);
  elsif p_action in ('restrict', 'unrestrict') then
    if p_kind = 'post' then
      select a.user_id into v_user from public.community_posts t join public.community_profiles a on a.id = t.author_id where t.id = p_id;
    else
      select a.user_id into v_user from public.community_comments t join public.community_profiles a on a.id = t.author_id where t.id = p_id;
    end if;
    if v_user is null then raise exception 'not_found'; end if;
    if p_action = 'restrict' then
      v_until := case when p_days is null then 'infinity'::timestamptz else now() + make_interval(days => greatest(p_days, 1)) end;
      insert into public.community_restrictions (user_id, until, reason) values (v_user, v_until, v_reason)
        on conflict (user_id) do update set until = excluded.until, reason = excluded.reason, created_at = now();
    else
      delete from public.community_restrictions where user_id = v_user;
    end if;
  else raise exception 'action_unknown';
  end if;
  if p_action in ('hide', 'block', 'restore') then
    update public.community_reports set resolved_at = now() where target_kind = p_kind and target_id = p_id and resolved_at is null;
    perform public.community_wipe_deleted();
  end if;
  insert into public.community_actions (operator_user_id, target_kind, target_id, action, reason, until)
    values (auth.uid(), p_kind, p_id, p_action, v_reason, v_until);
end $$;

-- 신고된 채로 글쓴이가 지운 것을 정리한다.
create function public.community_admin_dismiss(p_kind text, p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.community_is_operator() then raise exception 'operator_only'; end if;
  update public.community_reports set resolved_at = now() where target_kind = p_kind and target_id = p_id and resolved_at is null;
  perform public.community_wipe_deleted();
end $$;

-- ---------- 실행 권한 ----------
-- 새 함수는 기본으로 누구나 부를 수 있다. 모두 거둔 뒤 필요한 것만 준다.
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'community\_%'
  loop execute format('revoke all on function %s from public, anon, authenticated', f); end loop;
end $$;

grant execute on function public.community_list(text, integer, integer), public.community_post(bigint), public.community_comments_of(bigint) to anon, authenticated;
grant execute on function public.community_me(), public.community_join(text, text, boolean), public.community_rename(text),
  public.community_write_post(text, text, text), public.community_edit_post(bigint, text, text, text),
  public.community_write_comment(bigint, text), public.community_delete(text, bigint),
  public.community_report(text, bigint, text, text), public.community_my_items(), public.community_leave(boolean),
  public.community_is_operator(), public.community_admin_queue(), public.community_admin_act(text, bigint, text, text, integer),
  public.community_admin_dismiss(text, bigint) to authenticated;

-- 되돌리기(글이 모두 지워진다):
-- do $$ declare f regprocedure; begin
--   for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--     where n.nspname = 'public' and p.proname like 'community\_%' loop execute format('drop function %s cascade', f); end loop;
-- end $$;
-- drop table public.community_actions, public.community_reports, public.community_comments, public.community_posts,
--   public.community_restrictions, public.community_profiles;
