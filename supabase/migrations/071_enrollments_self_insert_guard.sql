-- =====================================================
-- 마이그레이션: 수강생 본인 INSERT의 상태·가격·모집 여부 검사
-- 배경: enrollments_insert_own 정책이 "본인 계정 + 종료되지 않은 기수"까지만 검사해서,
--       로그인한 사용자가 화면을 거치지 않고 유료 기수에 status='active'로 직접 등록할 수 있었다.
--       수강 시작 링크(/start/confirm)도 같은 길로 유료 기수를 결제 확인 없이 열었다.
-- 바뀌는 규칙: 학생이 스스로 넣을 수 있는 행은 모집 중(is_active)이고 종료되지 않은 기수에 한해
--   - status='paused'  : 계좌이체 신청(관리자 승인 대기)
--   - status='active'  : 가격이 0원인 기수의 무료 신청
--   뿐이다. 유료 기수의 수강 중 등록은 관리자(enrollments_admin_all)와 결제 완료 처리(서비스 키)만 한다.
-- 적용: 2026-12-14 Supabase MCP(apply_migration)로 원격 DB에 적용
-- =====================================================

create or replace function public.cohort_self_enroll_ok(p_cohort_id uuid, p_status enrollment_status)
returns boolean
language sql
stable security definer
set search_path to 'public'
as $$
  select exists (
    select 1 from cohorts c
    where c.id = p_cohort_id
      and c.closed_at is null
      and c.is_active
      and (p_status = 'paused' or (p_status = 'active' and c.price = 0))
  );
$$;

alter policy "enrollments_insert_own" on public.enrollments with check (
  auth.uid() = user_id
  and written_passed_at is null
  and public.cohort_is_open(cohort_id)
  and public.cohort_self_enroll_ok(cohort_id, status)
);

-- 되돌리기:
-- alter policy "enrollments_insert_own" on public.enrollments with check (
--   auth.uid() = user_id and written_passed_at is null and public.cohort_is_open(cohort_id));
-- drop function if exists public.cohort_self_enroll_ok(uuid, enrollment_status);
