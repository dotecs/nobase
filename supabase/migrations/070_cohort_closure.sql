-- 목적: 기수 종료. 종료된 기수(cohorts.closed_at이 있음)의 수강 등록은 강의 자료·학습 서비스 접근 근거가 되지 않는다.
--   수강 상태(enrollments.status)와 학습 기록은 바꾸지 않는다. 재개는 closed_at을 비우는 것이고, 그러면 종료 전 상태 그대로 돌아온다.
--   한 학생이 같은 강좌의 열린 기수에도 수강 중이면 그 강좌 접근은 유지된다(강좌 단위 판정).
--   번호: 068은 docs/spec-learn-professors-v1.md가 learn_user_settings_bgm 용으로 잡아 두었고 069는 교수 초상화라서 070을 쓴다.
--   배포 순서: 이 마이그레이션을 먼저 적용하고 앱을 배포한다. 앱 코드가 cohorts.closed_at을 읽기 때문에, 열이 없으면 수강 판정 조회가 실패한다.
--   이 파일만 먼저 적용하는 것은 안전하다(closed_at이 모두 NULL이라 기존 동작과 같다).
-- 적용 여부: 적용됨
-- 적용일: 2026-12-01
-- 적용자: Claude (대표 지시, Supabase MCP apply_migration)

begin;

-- 1. 종료 상태 -------------------------------------------------------------
alter table public.cohorts
  add column if not exists closed_at timestamptz,
  add column if not exists closed_by uuid references auth.users(id) on delete set null,
  add column if not exists closed_reason text;

comment on column public.cohorts.closed_at is '기수 종료 시각. NULL이면 운영 중. 값이 있으면 이 기수의 수강 등록으로는 강의 자료·학습 서비스에 접근할 수 없다';
comment on column public.cohorts.closed_by is '기수를 종료한 관리자';
comment on column public.cohorts.closed_reason is '종료 사유';

create index if not exists idx_cohorts_closed_at on public.cohorts(closed_at) where closed_at is not null;

-- 종료·재개 이력(추가만 한다)
create table if not exists public.cohort_closure_events (
  id uuid primary key default uuid_generate_v4(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  action text not null check (action in ('close', 'reopen')),
  reason text,
  actor_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists cohort_closure_events_cohort_created_idx on public.cohort_closure_events(cohort_id, created_at);
alter table public.cohort_closure_events enable row level security;
create policy cohort_closure_events_admin_select on public.cohort_closure_events for select to authenticated using (public.is_admin());
create policy cohort_closure_events_admin_insert on public.cohort_closure_events for insert to authenticated with check (public.is_admin());
grant all on public.cohort_closure_events to service_role;

-- 2. 판정 함수 -------------------------------------------------------------
create or replace function public.cohort_is_open(p_cohort_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from cohorts c where c.id = p_cohort_id and c.closed_at is null);
$$;

-- 이 강좌에서 내가 "종료된 기수의 수강생이기만 한" 상태인가. 관리자와 열린 기수 수강생은 false.
create or replace function public.course_closed_for_me(p_course_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null
    and not public.is_admin()
    and exists (
      select 1 from enrollments e join cohorts c on c.id = e.cohort_id
      where e.user_id = auth.uid() and e.status = 'active' and c.course_id = p_course_id and c.closed_at is not null)
    and not exists (
      select 1 from enrollments e join cohorts c on c.id = e.cohort_id
      where e.user_id = auth.uid() and e.status = 'active' and c.course_id = p_course_id and c.closed_at is null);
$$;

-- 무료 강의가 아닌 레슨이 종료된 기수 때문에 막혔는가
create or replace function public.lesson_closed_for_me(p_lesson_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from lessons l where l.id = p_lesson_id and not l.is_free and public.course_closed_for_me(l.course_id));
$$;

-- 학습 서비스(/learn)는 뿌리깊은수학(root-math) 강좌 수강으로 열린다(lib/learn/access.ts와 같은 기준)
create or replace function public.learn_closed_for_me()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select public.course_closed_for_me(c.id) from courses c where c.slug = 'root-math' limit 1), false);
$$;

-- 기존 판정 함수: 열린 기수의 수강만 인정
create or replace function public.can_access_lesson(p_lesson_id uuid)
returns boolean language plpgsql security definer as $$
begin
    return exists (
        select 1 from lessons l
        join cohorts c on c.course_id = l.course_id
        join enrollments e on e.cohort_id = c.id
        where l.id = p_lesson_id
        and e.user_id = auth.uid()
        and e.status = 'active'
        and c.closed_at is null
    );
end;
$$;

create or replace function public.has_enrollment(p_cohort_id uuid)
returns boolean language plpgsql security definer as $$
begin
    return exists (
        select 1 from enrollments e
        join cohorts c on c.id = e.cohort_id
        where e.user_id = auth.uid()
        and e.cohort_id = p_cohort_id
        and e.status = 'active'
        and c.closed_at is null
    );
end;
$$;

-- 3. 수강 등록을 근거로 여는 기존 정책: 열린 기수만 인정 ---------------------
alter policy "announcements_select_enrolled" on public.announcements using (
  exists (
    select 1 from enrollments e
    where e.cohort_id = announcements.cohort_id and e.user_id = auth.uid() and e.status = 'active'
      and public.cohort_is_open(e.cohort_id)));

alter policy "Users read own cohort subject_visibility_cohorts" on public.subject_visibility_cohorts using (
  exists (
    select 1 from enrollments e
    where e.cohort_id = subject_visibility_cohorts.cohort_id and e.user_id = auth.uid() and e.status = 'active'
      and public.cohort_is_open(e.cohort_id)));

alter policy "Subjects visible per visibility rule" on public.subjects using (
  exists (select 1 from profiles where profiles.user_id = auth.uid() and profiles.role = 'admin')
  or (
    is_published = true
    and exists (select 1 from courses c where c.id = subjects.course_id and c.is_published = true)
    and (
      visibility = 'public'
      or exists (select 1 from subject_visibility sv where sv.subject_id = subjects.id and sv.user_id = auth.uid())
      or exists (
        select 1 from subject_visibility_cohorts svc join enrollments e on e.cohort_id = svc.cohort_id
        where svc.subject_id = subjects.id and e.user_id = auth.uid() and e.status = 'active'
          and public.cohort_is_open(e.cohort_id)))));

-- 강의 자료 파일(lesson-resources 버킷)
alter policy "lesson_resources_select_enrolled" on storage.objects using (
  bucket_id = 'lesson-resources'
  and (
    public.is_admin()
    or exists (
      select 1 from enrollments e join cohorts c on c.id = e.cohort_id
      where e.user_id = auth.uid() and e.status = 'active' and c.closed_at is null)));

-- 종료된 기수에는 학생이 스스로 수강 신청할 수 없다(관리자는 enrollments_admin_all로 가능)
alter policy "enrollments_insert_own" on public.enrollments with check (
  auth.uid() = user_id and written_passed_at is null and public.cohort_is_open(cohort_id));

-- 4. 차단 정책(RESTRICTIVE): 기존 허용 정책이 넓어도 종료된 기수 학생은 막는다 ----
-- 레슨 본문(영상 주소 포함). 무료 레슨은 누구에게나 열려 있으므로 그대로 둔다.
create policy "lessons_cohort_closed_block" on public.lessons as restrictive for select to authenticated
  using (is_free or not public.course_closed_for_me(course_id));
create policy "lesson_videos_cohort_closed_block" on public.lesson_videos as restrictive for select to authenticated
  using (not public.lesson_closed_for_me(lesson_id));
-- 진도 기록: 읽기는 두고(기록 보존) 쓰기만 막는다. insert는 can_access_lesson이 이미 막는다.
create policy "lesson_progress_cohort_closed_block" on public.lesson_progress as restrictive for update to authenticated
  using (not public.lesson_closed_for_me(lesson_id));

-- 학습 서비스 테이블 전부(learn_*). 앱은 service role로 읽으므로 이 정책은 PostgREST 직접 접근을 막는 용도다.
do $$
declare t record;
begin
  for t in
    select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and c.relname like 'learn\_%' and c.relrowsecurity
    order by c.relname
  loop
    execute format(
      'create policy %I on public.%I as restrictive for all to authenticated using (not public.learn_closed_for_me()) with check (not public.learn_closed_for_me())',
      'learn_cohort_closed_block', t.relname);
  end loop;
end $$;

-- 풀이 사진(learn-evidence 버킷)
create policy "learn_evidence_cohort_closed_block" on storage.objects as restrictive for all to authenticated
  using (bucket_id <> 'learn-evidence' or not public.learn_closed_for_me())
  with check (bucket_id <> 'learn-evidence' or not public.learn_closed_for_me());

commit;

-- ROLLBACK:
-- begin;
-- drop policy if exists "learn_evidence_cohort_closed_block" on storage.objects;
-- do $$ declare t record; begin
--   for t in select tablename from pg_policies where schemaname = 'public' and policyname = 'learn_cohort_closed_block' loop
--     execute format('drop policy %I on public.%I', 'learn_cohort_closed_block', t.tablename);
--   end loop; end $$;
-- drop policy if exists "lesson_progress_cohort_closed_block" on public.lesson_progress;
-- drop policy if exists "lesson_videos_cohort_closed_block" on public.lesson_videos;
-- drop policy if exists "lessons_cohort_closed_block" on public.lessons;
-- alter policy "enrollments_insert_own" on public.enrollments with check (auth.uid() = user_id and written_passed_at is null);
-- alter policy "lesson_resources_select_enrolled" on storage.objects using (
--   bucket_id = 'lesson-resources' and (public.is_admin() or exists (
--     select 1 from enrollments e join cohorts c on c.id = e.cohort_id where e.user_id = auth.uid() and e.status = 'active')));
-- alter policy "Subjects visible per visibility rule" on public.subjects using (
--   exists (select 1 from profiles where profiles.user_id = auth.uid() and profiles.role = 'admin')
--   or (is_published = true
--     and exists (select 1 from courses c where c.id = subjects.course_id and c.is_published = true)
--     and (visibility = 'public'
--       or exists (select 1 from subject_visibility sv where sv.subject_id = subjects.id and sv.user_id = auth.uid())
--       or exists (select 1 from subject_visibility_cohorts svc join enrollments e on e.cohort_id = svc.cohort_id
--                  where svc.subject_id = subjects.id and e.user_id = auth.uid() and e.status = 'active'))));
-- alter policy "Users read own cohort subject_visibility_cohorts" on public.subject_visibility_cohorts using (
--   exists (select 1 from enrollments e where e.cohort_id = subject_visibility_cohorts.cohort_id and e.user_id = auth.uid() and e.status = 'active'));
-- alter policy "announcements_select_enrolled" on public.announcements using (
--   exists (select 1 from enrollments e where e.cohort_id = announcements.cohort_id and e.user_id = auth.uid() and e.status = 'active'));
-- create or replace function public.has_enrollment(p_cohort_id uuid) returns boolean language plpgsql security definer as $f$
--   begin return exists (select 1 from enrollments where user_id = auth.uid() and cohort_id = p_cohort_id and status = 'active'); end; $f$;
-- create or replace function public.can_access_lesson(p_lesson_id uuid) returns boolean language plpgsql security definer as $f$
--   begin return exists (select 1 from lessons l join cohorts c on c.course_id = l.course_id join enrollments e on e.cohort_id = c.id
--     where l.id = p_lesson_id and e.user_id = auth.uid() and e.status = 'active'); end; $f$;
-- drop function if exists public.learn_closed_for_me();
-- drop function if exists public.lesson_closed_for_me(uuid);
-- drop function if exists public.course_closed_for_me(uuid);
-- drop function if exists public.cohort_is_open(uuid);
-- drop table if exists public.cohort_closure_events;
-- drop index if exists public.idx_cohorts_closed_at;
-- alter table public.cohorts drop column if exists closed_reason, drop column if exists closed_by, drop column if exists closed_at;
-- commit;
