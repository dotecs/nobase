-- 목적: 교수 7명(리오·오르딘·세린·이솔·테오·나디아·카엘)의 인트로 음악을 교수 등록부에 넣는다.
--   파일: public/learn/professors/<id>/intro-v1.mp3 (48kHz 스테레오)
--     rio:   Suno 원제목 'A Journey Through the Woods', 172.7초, 약 4.1MB
--     ordin: Suno 원제목 'The Noble Return', 168.3초, 약 3.7MB
--     serin: Suno 원제목 'The Hero's Ascent', 89.5초, 약 2.1MB
--     isol:  Suno 원제목 'A Radiant Morning', 118.7초, 약 2.7MB
--     teo:   Suno 원제목 'The Quest for the Golden Key', 99.0초, 약 2.4MB
--     nadia: Suno 원제목 'The Ascending Path', 135.5초, 약 3.1MB
--     kael:  Suno 원제목 'The Return of the Hero', 153.4초, 약 3.4MB
--   원본: Suno에서 받은 MP3를 다시 압축하지 않고 꼬리표만 지웠다.
--   무손실 원본(WAV)은 저장소 밖 C:\microSaas\nobase\outputs\professor-music\ 에
--   '{순번}-{id}-intro-v1__{Suno 원제목}.wav' 이름으로 둔다.
--   인트로로 쓸 때는 8~12초로 잘라야 한다. 지금 파일은 자르지 않은 전체 곡이다.
-- 순서: 파일이 운영에 배포된 뒤에 실행한다(배포 전에 경로를 먼저 넣지 않는다).
-- 적용 여부: 2026-12-12 운영(nobase911)에 적용. 7행 갱신.
update public.learn_professors set music='{"main":"/learn/professors/rio/intro-v1.mp3"}'::jsonb, updated_at=now() where id='rio' and music is null;
update public.learn_professors set music='{"main":"/learn/professors/ordin/intro-v1.mp3"}'::jsonb, updated_at=now() where id='ordin' and music is null;
update public.learn_professors set music='{"main":"/learn/professors/serin/intro-v1.mp3"}'::jsonb, updated_at=now() where id='serin' and music is null;
update public.learn_professors set music='{"main":"/learn/professors/isol/intro-v1.mp3"}'::jsonb, updated_at=now() where id='isol' and music is null;
update public.learn_professors set music='{"main":"/learn/professors/teo/intro-v1.mp3"}'::jsonb, updated_at=now() where id='teo' and music is null;
update public.learn_professors set music='{"main":"/learn/professors/nadia/intro-v1.mp3"}'::jsonb, updated_at=now() where id='nadia' and music is null;
update public.learn_professors set music='{"main":"/learn/professors/kael/intro-v1.mp3"}'::jsonb, updated_at=now() where id='kael' and music is null;

-- 되돌리기
-- update public.learn_professors set music=null, updated_at=now() where id in ('rio','ordin','serin','isol','teo','nadia','kael');
