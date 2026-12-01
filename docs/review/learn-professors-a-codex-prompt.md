# 교수 등록부 — A단계 지시문 (Codex용)

> 2026-11-24 작성 · 스펙: [spec-learn-professors-v1.md](../spec-learn-professors-v1.md) · 이 지시문은 스펙 7절의 **A단계만** 다룬다.
>
> 2026-11-29 덧붙임: 당시 지시문이라 본문을 고치지 않았다. 등록부는 이제 `content/professors/professors.json`이 아니라 Supabase 표 `learn_professors`(067)이고, 배경음악 설정 마이그레이션은 068번으로 밀렸다. 지금 구조는 스펙 3-1과 4절을 본다.

## 작업 폴더

`C:\microSaas\nobase-professors` (브랜치 `codex/learn-professors`, `main`에서 갈라짐). 이 폴더 안에서만 작업한다. `C:\microSaas\nobase`와 다른 작업 폴더는 읽지도 고치지도 않는다. `node_modules`는 원본 폴더로 이어진 연결이다. 지우거나 다시 설치하지 않는다.

## 목표

교수 등록부를 넣고, 강의의 목소리를 "지금 환경값" 대신 "강의 버전에 찍힌 값"으로 읽게 길을 바꾼다. **이 단계가 끝나도 사용자에게 보이는 동작은 하나도 달라지지 않아야 한다.** 등록부에는 교수 한 명을 넣되 `voice`·`background`·`music`은 비워 둔다.

## 먼저 읽을 것

1. `docs/spec-learn-professors-v1.md` 전체. 이 지시문과 다르면 스펙이 우선이고, 다른 점을 보고한다.
2. `docs/learn-db-rules.md`.
3. `lib/learn/lessons/audio.ts`, `data.ts`, `seed.ts`, `master.ts`, `scripts/lesson-seed.mjs`.
4. `app/(admin)/admin/learn/lessons/actions.ts`와 `page.tsx`, `app/(main)/learn/lesson/actions.ts`.

## 만들 것

### 1. 등록부

- `content/professors/professors.json`: 스펙 3-1의 모양. 교수는 한 명만 넣는다.
  `id: "maren"`, `name: "마렌 토브"`, `subject_ids: ["basic"]`, `intro: "자주 막히는 지점을 하나씩 짚어, 첫 줄부터 다시 시작합니다."`. `voice`·`background`·`music` 키는 넣지 않는다.
- `lib/learn/professors/schema.ts`: zod 스키마. 과목이 두 교수에 겹치면 실패. `background`·`music` 경로는 `/learn/professors/`로 시작해야 한다. `voice`는 `{id, stability, similarity_boost, style, speed}`.
- `lib/learn/professors/index.ts`: `professorById`, `professorForSubject`, `professorForLesson(lessonId)`. 강의 → 과목은 `content/curricula/lesson-topics.json`의 첫 소단원 키 앞머리로 찾는다. 이미 같은 일을 하는 함수가 `master.ts`에 있으면 그것을 쓴다. 못 찾으면 `undefined`.
- 등록부에 출신·과거·세계관에 관한 글은 한 글자도 넣지 않는다.

### 2. DB 파일 (파일만 만든다. 적용하지 않는다)

- `supabase/migrations/066_learn_lesson_professor.sql`: `learn_lessons`에 `professor_id text`, `voice jsonb` 열 추가(`ADD COLUMN IF NOT EXISTS`, null 허용).
- 머리말에 목적, `적용 여부: 미적용`, 적용일·적용자 빈칸. 맨 아래 `-- ROLLBACK:` 주석.
- 067(배경음악 설정)은 D단계 몫이다. 이번에 만들지 않는다.
- `lib/database.types.ts`를 손으로 고쳐야 타입이 맞는다면 두 열만 더한다.

### 3. 목소리 길

- `audio.ts`에 `lessonVoice(row)`를 만든다. `row.voice`가 있으면 그 값을, 없으면 지금과 똑같이 `process.env.ELEVENLABS_VOICE_ID || LESSON_VOICE`를 돌려준다.
- 해시: `row.voice`가 **없을 때**의 `audioHash` 결과는 지금과 한 글자도 달라지면 안 된다. `row.voice`가 **있을 때**는 `id`와 설정값 네 개가 모두 해시에 들어간다.
- 생성 요청: `row.voice`가 있으면 그 설정값을 `voice_settings`에 쓴다(`speed` 포함). 없으면 지금 값 그대로.
- 스펙 3-3의 네 곳을 모두 `lessonVoice`로 바꾼다. 네 곳 말고도 `ELEVENLABS_VOICE_ID`나 `LESSON_VOICE`를 직접 읽는 실행 코드가 있으면 함께 바꾸고 보고한다.
- `voice` 열이 아직 없는 DB에서도 강의 열기·재생·관리자 화면이 지금처럼 동작해야 한다. `select('*')`로 읽는 곳은 열이 없으면 값이 `undefined`로 오므로 그대로 옛 길을 타면 된다. 열 이름을 직접 적어 고르는 조회를 새로 만들지 않는다.

### 4. 시드

- `seed.ts`의 삽입 행에 `professor_id`와 `voice`를 더한다. 값은 `professorForLesson(lesson.id)`에서 온다. 교수가 없으면 둘 다 null, 교수는 있는데 `voice`가 없으면 `professor_id`만.
- **열이 없는 DB에 시드하면 삽입이 실패한다.** 이 경우를 조용히 넘기지 말고, "066 마이그레이션을 먼저 적용하세요"라고 알 수 있는 오류로 끝낸다. 열을 빼고 다시 넣는 우회는 만들지 않는다.

## 테스트

스펙 8절 가운데 A단계에 해당하는 것.

- `lib/learn/professors/*.test.ts`: 스키마(과목 중복, 경로 형식), `professorForLesson`(수학 기초 강의, 소단원이 없는 강의, 교수 없는 과목 `prob`).
- `audio.test.ts`: **바꾸기 전 코드로 계산한 해시 값을 상수로 박아 넣은** 고정 테스트 하나(옛 길이 안 변했다는 증거). `voice`가 있을 때 설정값 하나만 달라도 해시가 달라지는 테스트.
- `seed.test.ts`: 도장 찍기 세 경우.
- `migrations.test.ts`: 066이 추가만 하는지(DROP·DELETE·TRUNCATE·ALTER COLUMN TYPE 없음).
- `npm run test`, `npm run lint`, `npm run build`를 돌리고 결과를 그대로 적는다. 이 작업과 무관하게 원래 실패하던 것이 있으면 `git stash` 없이, 바꾸기 전 커밋(`main`)의 결과와 견주어 구분해 적는다.

## 하지 않는 것

- B·C·D단계(목소리 자산, 배경 이미지, 배경음악, 화면 표시). 스튜디오 컴포넌트를 건드리지 않는다.
- 외부 API 호출(ElevenLabs 포함), DB 접속, 마이그레이션 적용, 시드 실행, 의존성 설치.
- 기존 강의 JSON·음성 행·마이그레이션 파일 수정. 060·062 머리말이 실제와 다르다고 보여도 고치지 말고 보고만 한다.
- 커밋·푸시·브랜치 변경. 작업 트리에 변경만 남긴다.
- 환경변수 값 출력.
- 검수 통과를 스스로 선언하는 일.

## 끝나면

`docs/review/learn-professors-a-report.md`에 적는다: 바꾼 파일 목록, 추가한 테스트와 실행 결과(명령과 통과·실패 수), 스스로 확인한 것, **확인하지 못한 것**, 스펙과 다르게 한 곳과 이유, 대표가 할 일(066 적용).
