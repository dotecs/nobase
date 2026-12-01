-- 목적: 교수 초상화 경로를 등록부 표에 둔다. 값 모양은 {"src":"/learn/professors/<id>/portrait-v1.webp","width":640,"height":800}.
--   파일은 public/learn/professors/<id>/에 정적 자산으로 둔다(scripts/convert-professor-portraits.mjs). 어드민 교수진 화면이 쓴다.
--   8행의 값은 이 파일이 아니라 적용 직후 별도 UPDATE로 채웠다(규칙 1: 마이그레이션은 추가만).
-- 적용 여부: 적용됨
-- 적용일: 2026-12-01
-- 적용자: Claude (Supabase MCP apply_migration, 대표 지시)
ALTER TABLE public.learn_professors ADD COLUMN IF NOT EXISTS portrait jsonb;
-- ROLLBACK: ALTER TABLE public.learn_professors DROP COLUMN IF EXISTS portrait;
