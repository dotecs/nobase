-- 목적: 마렌 토브의 인트로 음악(강의 커버 화면 등에 쓸 곡)을 교수 등록부에 넣는다.
--   파일: public/learn/professors/maren/intro-v1.mp3 (138.3초, 48kHz 스테레오, 약 3.2MB)
--   원본: Suno에서 만든 'A New Dawn'을 MP3로 받아 다시 압축하지 않고 꼬리표(제목·계정 이름·출처 주소·표지 그림)만 지웠다.
--   무손실 원본(WAV)은 저장소 밖 C:\microSaas\nobase\outputs\professor-music\01-maren-intro-v1__A New Dawn.wav 에 둔다.
--   인트로로 쓸 때는 8~12초로 잘라야 한다. 지금 파일은 자르지 않은 전체 곡이다.
-- 순서: 파일이 운영에 배포된 뒤에 실행한다(배포 전에 경로를 먼저 넣지 않는다).
-- 적용 여부: 2026-12-10 운영(nobase911)에 적용. 1행 갱신.
update public.learn_professors set music='{"main":"/learn/professors/maren/intro-v1.mp3"}'::jsonb, updated_at=now() where id='maren' and music is null;

-- 되돌리기
-- update public.learn_professors set music=null, updated_at=now() where id='maren';
