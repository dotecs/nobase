-- 목적: 8명 교수의 learn_professors.background에 강의 배경 4장 경로를 넣는다(데이터 변경. 스키마 변경·마이그레이션 아님).
-- 적용 여부: 적용됨 (2026-12-08, 운영 URL 40개 200 확인 뒤 Supabase MCP로 실행, 8행 변경)
-- 순서: 이 브랜치(feat/learn-professor-backgrounds)의 public/learn/professors/<id>/bg-*-v1.webp가 운영에 배포된 뒤,
--   운영 URL 32개가 200·image/webp인지 확인하고 나서 실행한다(먼저 넣으면 배경 층이 404를 받는다. 화면은 기존 배경으로 돌아가지만 요청은 생긴다).
-- 바뀌는 열: background, updated_at 뿐. voice·music·portrait·persona·registered는 건드리지 않는다.
-- 변경 전 값: docs/review/learn-professor-backgrounds-v1-before.json (8행 모두 background = null, 2026-12-01 조회)
-- 화면 반영: registered=true인 교수만 강의에 쓰인다. 2026-12-01 현재 maren(basic)만 true이므로 수학 기초 강의에만 나타난다.
UPDATE public.learn_professors AS p
SET background = jsonb_build_object(
      'light',          '/learn/professors/' || p.id || '/bg-landscape-light-v1.webp',
      'dark',           '/learn/professors/' || p.id || '/bg-landscape-dark-v1.webp',
      'portrait_light', '/learn/professors/' || p.id || '/bg-portrait-light-v1.webp',
      'portrait_dark',  '/learn/professors/' || p.id || '/bg-portrait-dark-v1.webp'),
    updated_at = now()
WHERE p.id IN ('maren','rio','ordin','serin','isol','teo','nadia','kael')
  AND p.background IS NULL;  -- 변경 전과 다르면(누가 먼저 넣었으면) 덮어쓰지 않는다. 8행이 바뀌었는지 확인한다.
-- 확인: SELECT id, registered, background FROM public.learn_professors ORDER BY sort;
-- ROLLBACK: UPDATE public.learn_professors SET background = NULL, updated_at = now() WHERE id IN ('maren','rio','ordin','serin','isol','teo','nadia','kael');
