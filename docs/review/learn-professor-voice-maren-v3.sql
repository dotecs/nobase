-- 마렌 토브 목소리 변경 (2026-12-17, 대표 지시)
-- ElevenLabs "Maren_v3". 설정값(stability 0.5, similarity_boost 0.8, style 0, speed 1)은 그대로다.
-- 이미 만든 강의 판은 만들 때의 목소리를 판마다 갖고 있어 바뀌지 않는다. 이 뒤에 새로 올리는 판부터 새 목소리를 쓴다.
-- 적용 여부: 2026-12-17 운영(nobase911)에 적용. 1행 갱신.
update learn_professors
set voice = voice || '{"id":"0FluWB1nNzSc6r3i6beV"}'::jsonb, updated_at = now()
where id = 'maren' and voice->>'id' = 'WAGae45npic9CAyVIlz8'
returning id, voice;

-- ROLLBACK:
-- update learn_professors set voice = voice || '{"id":"WAGae45npic9CAyVIlz8"}'::jsonb, updated_at = now() where id = 'maren';
