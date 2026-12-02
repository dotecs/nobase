# 교수 등록부와 강의 자산(목소리·배경·배경음악) v1

> 작성: Claude (2026-11-24). 구현: Codex. 검수: Claude. 자산 선택과 DB 적용: 대표.
> 앞선 문서: `docs/spec-learn-lessons-v1.md`(강의·문장 음성), `docs/spec-learning-studio-v3.md`(스튜디오 화면), `docs/learn-db-rules.md`(DB 규칙).
> 캐릭터 원본: 저장소 밖의 공개 캐릭터 카드 v0.3.4(`NOBASE-public-character-cards.md`). 내부 세계관 문서는 이 작업의 입력이 아니다.

## 0. 한 줄 요약

과목마다 교수 한 명을 등록해 두고, 강의는 자기 과목의 교수에게서 **목소리·배경 이미지·배경음악**을 받아 쓴다. 코드는 교수 한 명(수학 기초)으로 끝까지 만들고, 나머지 일곱 명은 **자산과 등록부 한 줄만 더해서** 붙인다.

## 1. 지금 상태 (2026-11-24 저장소 기준)

| 항목 | 상태 |
|---|---|
| 강의 | `content/lessons/` 31개. 수학 기초 20개, 기본 함수 11개(`rm-20`~`rm-22-*`). 과목 연결은 `content/curricula/lesson-topics.json`의 소단원 키 → `master.json` |
| 과목 | `master.json`에 9개: `basic` `func` `alggeo` `diff` `integ` `linalg` `multi` `engmath` `prob` |
| 문장 음성 | `lib/learn/lessons/audio.ts`가 ElevenLabs로 문장마다 생성. 행은 `learn_lesson_audio`(강의·버전·문장이 기본키) |
| 목소리 | 하나로 고정. `process.env.ELEVENLABS_VOICE_ID \|\| LESSON_VOICE`를 네 곳에서 읽는다(아래 3-3) |
| 음성 해시 | `audioHash` = 대본 + 목소리 + 모델. 재생할 때 **지금 목소리로 계산한 해시와 같은 행만** 내보낸다(`data.ts`의 `audioPlayback`) |
| 배경 이미지·배경음악 | 없음 |
| 화면 설정 | `learn_user_settings.studio_theme`(dark/light) 하나 |

**가장 조심할 점**: 목소리 값을 바꾸는 순간, 발행 중인 강의의 음성 행이 전부 해시 불일치가 되어 **강의가 무음이 된다.** 그래서 목소리는 "지금 값"이 아니라 **강의 버전에 찍어 둔 값**으로 읽게 바꾼다(3-2).

## 2. 범위

| 항목 | 내용 |
|---|---|
| 만드는 것 | 교수 등록부, 강의 버전의 목소리 도장, 스튜디오 배경 층, 배경음악 트랙과 켜고 끄기, 자산 출처 기록 |
| 자산 | 수학 기초 교수 한 명분: 목소리 1, 배경 이미지 한 벌, 배경음악 1곡 |
| 고치는 것 | `lib/learn/lessons/audio.ts`, `data.ts`, 강의 관리자 화면과 액션, 학습자 강의 액션, `scripts/lesson-seed.mjs`와 `seed.ts`, 스튜디오 컴포넌트, `lib/learn/user-settings.ts` |
| DB | 열 추가 2건과 교수 표 1개(4절). 추가만 한다 |
| 범위 밖 | 나머지 일곱 교수의 자산, 교수 초상·캐릭터 그림, 교수 소개 페이지, 강의 대본을 카드 말투로 다시 쓰는 일, 유머·관계 대사 삽입, `prob`(확률과 통계) 교수 지정, 세계관 공개 장치 |

## 3. 교수 등록부

### 3-1. 저장 위치

> 2026-11-29 변경: 처음에는 `content/professors/professors.json` 파일이었다. 지금은 Supabase 표 `learn_professors`(067 마이그레이션)가 유일한 원본이고, JSON 파일은 지웠다. 관리는 어드민 `/admin/learn/professors` 화면에서 한다.

표 `learn_professors`는 교수 한 명이 한 행이다(8행). 행 검사 스키마는 `lib/learn/professors/personas.ts`의 `professorRowSchema`, 등록부 모양은 `lib/learn/professors/schema.ts`, 조회 함수는 `lib/learn/professors/index.ts`의 `loadRegistry(client)`.

| 열 | 내용 |
|---|---|
| `id` | `maren` 같은 고정 id. 한 번 정하면 바꾸지 않는다 |
| `subject_id` | 담당 과목 하나. unique |
| `sort` | 화면 순서 |
| `name`, `intro` | 학습자 화면에 쓰는 이름과 공개 소개 |
| `registered` | `true`인 교수만 등록부로 쓴다(강의 seed가 읽는다). 지금은 마렌 한 명 |
| `voice` | `{ "id": "<ElevenLabs voice id>", "stability": 0.5, "similarity_boost": 0.8, "style": 0, "speed": 1 }` 또는 null |
| `background` | `{ "light", "dark", "portrait_light", "portrait_dark" }`(`/learn/professors/<id>/...webp`) 또는 null |
| `music` | `{ "main": "/learn/professors/<id>/bgm-main.mp3" }` 또는 null |
| `portrait` | `{ "src": "/learn/professors/<id>/portrait-v1.webp", "width": 640, "height": 800 }` 또는 null. 어드민 교수진 화면의 초상화(069, 2026-12-01 추가). 학습자 화면에는 아직 쓰지 않는다 |
| `persona` | 공개 카드의 제작용 정보(성별·보이는 나이·외형·말투 등). 어드민과 대본 작성용이며 학습자 화면에는 쓰지 않는다 |
| `card_version`, `updated_at`, `updated_by` | 카드 판, 마지막 수정 시각과 수정자 |

- 이름은 초안이라 바뀔 수 있고, 그때는 `name`만 고친다.
- `voice`, `background`, `music`은 각각 선택 항목이다. 없으면 그 기능만 꺼진다(목소리는 옛 방식으로 돌아간다). 어드민 화면에서는 바꾸지 않는다.
- 한 과목에 교수는 한 명이다. `subject_id`가 unique이고, 등록부 스키마도 과목·id 중복을 거부한다.
- RLS를 켜고 정책을 두지 않는다. 서버 코드가 서비스 키로만 읽고 쓴다.
- 등록부에 **적지 않는 것**: 출신, 과거, 소속, 세계관, 내부 문서의 어떤 문장도. 공개 카드의 유머·관계 대사도 옮기지 않는다(대본 작업의 몫).

### 3-2. 강의가 교수를 찾는 길

`professorForLesson(lessonId)`: `lesson-topics.json`의 첫 소단원 키 → `master.json`에서 그 키가 든 과목 → 등록부(`registered=true`인 행)에서 그 과목을 맡은 교수. **키의 앞머리로 과목을 짐작하지 않는다**(`linear`·`quad.*`는 `func` 과목이다. 소단원 239개 가운데 212개가 앞머리와 과목 id가 다르다). 못 찾으면 `undefined`이고, 그 강의는 지금과 똑같이 동작한다.

배경과 배경음악은 재생할 때 이 함수로 바로 읽는다(자산 파일만 바꾸면 모든 강의에 반영).

목소리는 다르다. **강의 버전을 시드할 때** 등록부의 목소리를 그 행에 찍는다.

- `learn_lessons`에 `professor_id text`, `voice jsonb` 두 열을 더한다. 둘 다 null 허용.
- `npm run lesson:seed`가 새 draft 버전을 넣을 때 `professorForLesson`의 `id`와 `voice` 객체를 그대로 넣는다. 교수가 없거나 `voice`가 없으면 null.
- `voice`가 null인 행은 **옛 방식 그대로**다: `process.env.ELEVENLABS_VOICE_ID || LESSON_VOICE`, 지금의 해시 식, 지금의 `voice_settings`. 이미 만든 음성이 한 글자도 다시 생성되면 안 된다.
- `voice`가 있는 행은 그 값으로 생성하고, 해시에 `id`와 설정값 네 개를 모두 넣는다(설정만 바꿔도 다시 만들어지도록). 모델은 `LESSON_MODEL` 그대로.

이렇게 하면 목소리를 바꾸는 절차가 안전해진다: 등록부 수정 → 강의를 새 draft 버전으로 시드 → 그 버전 음성 생성 → 들어 보고 발행. 발행 중인 옛 버전은 그동안 옛 목소리로 계속 나온다.

### 3-3. 목소리를 읽는 네 곳

지금 `ELEVENLABS_VOICE_ID||LESSON_VOICE`를 직접 읽는 자리를 모두 `lessonVoice(row)` 한 함수로 바꾼다.

| 파일 | 하는 일 |
|---|---|
| `app/(admin)/admin/learn/lessons/actions.ts` | 음성 생성 |
| `app/(admin)/admin/learn/lessons/page.tsx` | 남은 문장·글자 수 계산 |
| `app/(main)/learn/lesson/actions.ts` | 길이 기록 때 해시 대조 |
| `lib/learn/lessons/data.ts` | 재생용 행 고르기 |

버전 간 재사용(`learn_lesson_audio_reuse_idx`)은 해시가 같을 때만 일어나므로 그대로 둔다. 목소리가 바뀐 버전은 자연히 재사용되지 않는다.

## 4. DB

`docs/learn-db-rules.md`를 따른다. 적용은 대표가 한다. 파일 상단에 목적·적용 여부·적용일, 하단에 `-- ROLLBACK:` 주석.

| 파일 | 내용 |
|---|---|
| `066_learn_lesson_professor.sql` | `ALTER TABLE public.learn_lessons ADD COLUMN IF NOT EXISTS professor_id text, ADD COLUMN IF NOT EXISTS voice jsonb;` (2026-11-29 적용) |
| `067_learn_professors.sql` | 교수 등록부·페르소나 표 `learn_professors` 생성과 8행 입력 (2026-11-29 적용, 3-1) |
| `069_learn_professor_portrait.sql` | `ALTER TABLE public.learn_professors ADD COLUMN IF NOT EXISTS portrait jsonb;` (2026-12-01 적용. 8행 값은 적용 직후 UPDATE로 채움. 파일은 `scripts/convert-professor-portraits.mjs`로 만든다) |
| `068_learn_user_settings_bgm.sql` | `ALTER TABLE public.learn_user_settings ADD COLUMN IF NOT EXISTS studio_bgm text NOT NULL DEFAULT 'off' CHECK (studio_bgm IN ('off','on'));` (처음 계획은 067번이었으나 번호를 교수 표에 넘겼다. 아직 파일 없음) |

- 코드는 두 열이 **아직 없어도** 죽지 않아야 한다(`loadStudioTheme`처럼 오류면 기본값). 마이그레이션 적용 전에 배포될 수 있다.
- 060·062번 파일 머리말에는 "미적용"이라고 적혀 있다. 구현 전에 원격 DB의 실제 상태를 대표에게 확인하고, 머리말이 틀렸으면 이 작업에서 고치지 말고 보고만 한다.

## 5. 자산

### 5-1. 두는 곳

`public/learn/professors/<id>/`. 서명 주소 없이 정적 파일로 낸다.

- 문장 음성은 강의 내용이라 비공개 버킷에 두지만, 배경과 배경음악은 강의 내용이 아니고 무료 강의의 비로그인 사용자에게도 나가야 한다.
- 원본(무손실, 편집용)은 `design/professors/<id>/`에 둔다. `public`의 파일은 원본에서 만든다.

### 5-2. 목소리

- 공개 카드의 **말투 줄만** 근거로 삼는다. 수학 기초: "포근한 중저음".
- ElevenLabs에서 후보를 3개 만든다. 같은 대본 두 개로 들어 본다: 발행 중인 강의 한 편의 한 장면, 그리고 수식이 많은 장면 하나.
- 고르는 사람은 대표다. 고른 뒤 `voice.id`와 설정값을 등록부에 적는다.
- 한국어 수식 낭독에서 숫자·문자가 뭉개지는지(이/일/에이, 영/공)를 후보마다 적어 둔다.
- 강의 한 편만 새 버전으로 만들어 끝까지 들은 뒤, 나머지를 일괄 시드한다. 31편 전체를 다시 만드는 글자 수는 관리자 화면의 "남은 글자 수"로 먼저 본다.

### 5-3. 배경 이미지

- 교수당 네 장: 가로(16:9) 밝은 것·어두운 것, 세로 밝은 것·어두운 것. WebP, 장당 300KB 이하. 처음 기준은 가로 1920×1080·세로 1080×1920이었으나 생성 도구가 1672×941까지만 내므로, 확대하지 않고 가로 1664×936·세로 936×1664로 맞춘다(2026-12-01, `scripts/convert-professor-backgrounds.mjs`, 적용 기록 `docs/review/learn-professor-backgrounds-v1.md`).
- 글자, 숫자, 사람, 얼굴, 로고를 넣지 않는다. 공개 카드에 없는 소품을 그리지 않는다.
- 다른 차원·별·문·균열처럼 **출신이나 정체를 떠올리게 하는 것**을 넣지 않는다. 공통 문양은 넣지 않는다(넣으려면 대표 승인).
- 판서와 수식보다 눈에 띄면 실패다. 채도와 대비를 낮추고, 무대가 놓이는 가운데는 비워 둔다.

### 5-3-1. 강의 커버

- 교수당 한 장, WebP 1664×936, 300KB 이하. `public/learn/professors/<id>/cover-v1.webp`(`scripts/convert-professor-covers.mjs`). 지금은 어드민 교수진 화면과 강의실 미리보기에서만 쓴다. 학습자 화면에 쓰려면 DB 열을 먼저 정한다(`docs/review/learn-professor-covers-v1.md`).

### 5-4. 배경음악

- 교수당 한 곡. 60~120초, 처음과 끝이 이어지는 반복 재생용. 가사·목소리·뚜렷한 선율 없음. MP3 128kbps 이하.
- **작은 소리로 만든 파일을 낸다.** iOS 사파리는 스크립트로 음량을 낮출 수 없으므로, 해설 아래에 깔리는 크기를 파일 자체에 굽는다. 기준: 해설 문장 음성보다 통합 음량이 20LU 이상 낮을 것. 실제 값은 들어 보고 정해 README에 적는다.
- 쓸 수 있는 권리가 분명한 것만 쓴다(직접 생성했거나 상업 이용이 허용된 것).

### 5-5. 출처 기록

`design/professors/README.md`에 자산마다 한 줄: 파일, 만든 도구와 모델, 입력한 지시문, 만든 날, 고른 사람, 이용 조건. 지시문에 내부 세계관 문서의 표현을 쓰지 않는다.

## 6. 화면

### 6-1. 배경 층

- 스튜디오의 가장 뒤에 한 층을 둔다. 무대(그래프·판서·풀이 줄)와 자막, 재생 막대의 **불투명한 면 뒤**에만 보인다. 무대 안쪽 바탕을 투명하게 바꾸지 않는다.
- 테마(dark/light)와 화면 방향에 맞는 한 장만 불러온다. 이미지가 없거나 실패하면 지금 배경 그대로.
- `frame=16x9`(영상 촬영용)와 `chrome=0`에서도 같은 규칙으로 나온다.
- 어느 요소 뒤에 둘지는 `StudioShell`·`StudioFrame`·`StageLayout`을 읽고 Codex가 정해 QA 문서에 적는다. 기존 스냅샷·레이아웃 테스트가 깨지면 층 위치를 다시 잡는다.
- 2026-12-01 구현: `components/studio/StudioBackdrop.tsx`(`.studio` 안 `z-index:-1`, 조작 받지 않음), 조회는 `lib/learn/professors/background.ts`의 `lessonBackground`. 위치와 확인 결과는 `docs/review/learn-professor-backgrounds-v1.md`.

### 6-2. 배경음악

- 문장 음성과 **다른** `<audio loop>` 하나. 강의가 재생 중일 때만 나오고, 일시정지·장면 끝·강의 끝에서 멈춘다. 다시 재생하면 멈춘 자리에서 잇는다.
- 재생 속도(`PLAYBACK_RATES`, 0.8~1.5배)는 배경음악에 적용하지 않는다. 탐색해도 처음으로 돌리지 않는다.
- 기본은 **꺼짐**. 재생 막대에 켜고 끄는 단추 하나(자막 단추 옆). 로그인 사용자는 `learn_user_settings.studio_bgm`에 저장하고, 비로그인은 그 화면에서만 유지한다.
- 꺼져 있으면 파일을 **내려받지 않는다**(`preload="none"`, 켤 때 `src` 지정).
- 문장 음성이 없는 강의(무음 재생)에서도 켜면 나온다. 배경음악 실패는 조용히 무시하고 강의 재생을 막지 않는다.
- 교수가 없거나 `music`이 없으면 단추를 그리지 않는다.

### 6-3. 이름 표시

강의 화면의 과목 표시 옆에 교수 `name` 한 줄. `intro`는 코스 사이드바(`CourseSidebar`)의 "현재 강의" 묶음 위에만. 그 밖의 소개 화면은 만들지 않는다.

## 7. 작업 순서와 통과 기준

**A. 등록부와 목소리 길** (자산 없음, 동작 변화 없음)
- 등록부·스키마·조회 함수, 066 마이그레이션 파일, 시드의 도장, `lessonVoice`로 네 곳 교체.
- 통과: 등록부에 `voice`가 없는 상태에서 기존 31개 강의의 `audioHash`가 바꾸기 전과 한 글자도 다르지 않다(테스트로 고정). `voice`가 있는 행은 해시가 달라지고 설정값 하나만 바꿔도 달라진다. 열이 없는 DB에서도 강의가 열린다.

**B. 수학 기초 목소리 교체**
- 후보 3개 → 대표 선택 → 강의 한 편 새 버전 → 확인 → 나머지 시드와 생성.
- 통과: 새 버전을 발행하기 전까지 옛 버전이 옛 목소리로 끊김 없이 나온다. 발행 뒤 그 강의는 전 문장이 새 목소리다(한 강의 안에 두 목소리가 섞이지 않는다).

**C. 배경 이미지**
- 통과: 밝은·어두운 테마 × 가로·세로 네 경우에서 수식과 자막의 글자 대비가 배경 넣기 전과 같다(무대 면은 그대로이므로). 390px 폭 세로 화면에서 무대를 가리지 않는다. 이미지가 404여도 화면이 깨지지 않는다.

**D. 배경음악**
- 통과: 기본 꺼짐. 켜면 재생·정지에 맞춰 따라오고 배속에 영향받지 않는다. 꺼진 상태에서 네트워크 요청이 없다. 설정이 다음 방문에 유지된다. iOS 사파리에서 해설이 음악에 묻히지 않는다(실기기 확인, 못 하면 못 했다고 적는다).

A는 혼자 배포할 수 있다. B·C·D는 서로 기다리지 않는다. 일곱 교수 추가는 A~D가 끝난 뒤 등록부와 자산만으로 한다. 그때 코드를 고쳐야 한다면 이 설계가 틀린 것이므로 먼저 보고한다.

## 8. 테스트

- `lib/learn/professors/*.test.ts`: 스키마(과목 중복, 경로 형식), `professorForLesson`(있는 과목, 없는 과목, `prob`).
- `audio.test.ts`: 옛 해시 고정값, 새 해시의 설정 민감도, 한 버전 안에서 목소리가 하나인지.
- `seed.test.ts`: 도장 찍기, 교수 없는 강의는 null.
- `migrations.test.ts`: 066·068이 추가만 하는지. 067(교수 표)은 `personas.test.ts`가 8행의 페르소나를, 069(초상화 열)는 `portraits.test.ts`가 열과 파일을 검사한다.
- 스튜디오: 배경 층 유무, 단추 유무, 꺼짐일 때 `src` 없음, 재생·정지 연동.
- `npm run test`, `npm run lint`, `npm run build`가 통과해야 한다.

## 9. 하지 않는 것

- 등록부나 코드, 자산 지시문에 내부 세계관 문서의 내용을 옮기지 않는다.
- 발행 중인 강의 버전의 `voice` 열을 고쳐 쓰지 않는다(목소리 교체는 언제나 새 버전으로).
- 기존 음성 파일과 행을 지우지 않는다.
- 배경음악을 문장 음성 파일에 섞어 굽지 않는다.
- 사람이 들어 보지 않은 것을 "확인했다"고 적지 않는다. 목소리가 인물에 어울리는지, 음악이 방해되는지, 배경이 산만한지는 대표와 실제 청취자가 판단한다.

## 10. 대표가 정할 것

| 결정 | 기본안 | 언제 필요한가 |
|---|---|---|
| 자산을 `public/`에 둘지 | 둔다(5-1) | C·D 시작 전 |
| 배경음악 기본값 | 꺼짐 | D 시작 전 |
| 수학 기초 목소리 | 후보 3개 중 선택 | B |
| 31편 재생성 비용 승인 | 한 편 확인 뒤 | B |
| 교수 `id`와 이름 | `maren` / 마렌 토브(초안) | A 시작 전 |
| `prob` 과목의 교수 | 정하지 않음(옛 방식으로 동작) | 그 과목 강의를 만들 때 |

## 11. 보고 양식 (Codex → 검수)

단계마다: 바꾼 파일, 추가한 테스트와 결과, 스스로 확인한 것과 **확인하지 못한 것**, 대표가 해야 할 일(DB 적용, 듣고 고르기). 외부 생성 도구를 썼으면 쓴 글자 수·곡 수·장 수를 적는다.
