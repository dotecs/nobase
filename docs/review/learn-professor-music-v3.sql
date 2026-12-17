-- 마렌 토브 강의실 배경음악 등록 (2026-12-15)
-- 곡: "Amber Terrace" → public/learn/professors/maren/bgm-v1.mp3 (태그 제거, 재인코딩 없음)
-- WAV 원본: C:\microSaas\nobase\outputs\professor-music\01-maren-bgm-v1__Amber Terrace.wav
-- 새 열·마이그레이션 없음. 기존 music(jsonb)에 선택 키 bgm을 더한다.
--   main: 도입 화면의 인트로 곡(그대로) / bgm: 강의 중 되풀이하는 곡. bgm이 없으면 main을 쓴다.
-- 적용 여부: 2026-12-17 운영(nobase911)에 적용. 1행 갱신.
update learn_professors
set music = music || '{"bgm":"/learn/professors/maren/bgm-v1.mp3"}'::jsonb
where id = 'maren' and music is not null
returning id, music;

-- ROLLBACK:
-- update learn_professors set music = music - 'bgm' where id = 'maren';
