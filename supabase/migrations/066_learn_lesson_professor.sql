-- 목적: 강의 버전에 교수와 목소리 설정 기록 (기존 행은 NULL)
-- 적용 여부: 적용됨
-- 적용일: 2026-11-29
-- 적용자: Claude (Supabase MCP apply_migration, 대표 지시)
ALTER TABLE public.learn_lessons
  ADD COLUMN IF NOT EXISTS professor_id text,
  ADD COLUMN IF NOT EXISTS voice jsonb;

-- ROLLBACK: ALTER TABLE public.learn_lessons DROP COLUMN IF EXISTS voice, DROP COLUMN IF EXISTS professor_id;
