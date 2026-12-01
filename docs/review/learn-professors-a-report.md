# 교수 등록부 A단계 구현 보고

> 2026-11-29 덧붙임: 이 보고는 당시 기록이라 본문을 고치지 않았다. 그 뒤 등록부는 `content/professors/professors.json`에서 Supabase 표 `learn_professors`(067 마이그레이션, 적용됨)로 옮겼고 JSON 파일은 지웠다. 066도 2026-11-29에 운영 DB에 적용했다. 지금 구조는 `docs/spec-learn-professors-v1.md` 3-1과 4절을 본다.

2026-11-24 · 검수 요청용 · DB 미접속 / 066 미적용 / 자산 미제작

## 결과와 작업 범위

마렌 한 명의 등록부, 강의 버전의 교수·목소리 도장, 네 호출부의 `lessonVoice(row)` 경로와 테스트를 준비했다. 사용자 화면을 추가하지 않았다. 검수 통과를 선언하지 않으며 실제 DB·브라우저 재생 확인은 남아 있다.

작업 시작 시 이 폴더에는 A단계 구현과 일부 테스트가 이미 있었다. 기존 변경을 보존하고 요구사항을 대조했으며, 이번에는 문장별 기존 해시 고정값·관리자 경로·버전 고정·JSONB 키 순서·정확한 레거시 요청 설정·필수 목소리 필드 테스트와 설명 주석을 보강했다. 변경 목록은 이 폴더 안의 기존 `.verification/main` 사본과 최종 소스를 비교한 것이다. 이를 이번 실행에서 모두 처음 작성했다고 주장하지 않는다.

작업 폴더는 `C:\microSaas\nobase-professors`다. 초기 Git 조회는 work tree/권한 오류가 났다. 이 폴더의 `.git`이 읽기 금지된 원본 저장소를 가리키는 것을 확인한 뒤 Git 조회를 중단했다. 커밋·푸시·브랜치 변경·stash를 하지 않았다. 이후 소스 비교와 기존 코드 실행은 작업 폴더 내부의 사본만 이용했다.

## 변경 파일

| 파일 | 내용 |
|---|---|
| `content/professors/professors.json` | `maren`, 마렌 토브, `basic`, 지정 소개문. `voice`·`background`·`music` 키 없음 |
| `lib/learn/professors/schema.ts` | 등록부·목소리 스키마, 과목 중복과 교수 ID 중복 거부, 자산 경로 접두사 검사 |
| `lib/learn/professors/index.ts` | ID·과목·강의 조회. 첫 소단원 키의 앞머리로 과목 결정, 없으면 undefined |
| `supabase/migrations/066_learn_lesson_professor.sql` | nullable `professor_id text`, `voice jsonb` 추가만 수행하는 미적용 파일. 목적·적용 상태·빈 적용일/적용자·주석 롤백 |
| `lib/learn/lessons/types.ts` | 기존 DB 행도 표현하도록 선택적 nullable 두 열 추가 |
| `lib/learn/lessons/seed.ts` | 신규 draft에 등록부 ID/목소리 도장. 열 누락 오류는 066 적용 안내 후 종료, 열 제거 재시도 없음 |
| `lib/learn/lessons/audio.ts` | 문자열/설정 객체 목소리 지원. 레거시 해시 형식 보존, 새 해시의 다섯 필드 정규 순서, 요청에 speed 포함 |
| `lib/learn/lessons/data.ts` | 재생 행 검증에서 강의 버전 목소리 사용 |
| `app/(admin)/admin/learn/lessons/actions.ts` | 음성 생성에 조회한 강의의 목소리 전달 |
| `app/(admin)/admin/learn/lessons/page.tsx` | 생성 수·남은 문장·글자 수 계산에 해당 버전 목소리 전달 |
| `app/(main)/learn/lesson/actions.ts` | 길이 기록의 해시 조건에 발행 버전 목소리 전달 |
| `lib/learn/professors/professors.test.ts` | 등록부·경로·과목 중복·조회·목소리 필수 필드 테스트 |
| `lib/learn/lessons/audio.test.ts` | 기존 고정 해시, 31강 전체 비교, 다섯 필드 민감도, 생성 요청 및 버전 고정 테스트 |
| `lib/learn/lessons/legacy-audio-hashes.json` | 변경 전 코드로 계산한 31강 616문장의 해시 상수 |
| `lib/learn/lessons/seed.test.ts` | 교수 없음/목소리 없음/목소리 있음, 066 미적용 오류 테스트 |
| `lib/learn/lessons/migrations.test.ts` | 066의 추가 전용 SQL 검사 |
| `lib/learn/lessons/professor-playback.test.ts` | 열 없는 행·NULL·목소리 도장 행의 재생 조회 모의 테스트 |
| `lib/learn/lessons/professor-admin.test.tsx` | 위 세 행 유형에서 관리자 집계와 생성 호출 경로 모의 테스트 |
| `lib/learn/lessons/studio-audio-duration.test.ts` | 길이 기록이 버전 목소리를 해시에 전달하는지 확인. 스튜디오 컴포넌트는 수정하지 않음 |
| `docs/review/learn-professors-a-report.md` | 이 보고서 |

`master.ts`에는 강의에서 과목 하나를 돌려주는 함수가 없어 첫 키 연결을 교수 조회 모듈에서 구현했다. `scripts/lesson-seed.mjs`는 이미 `seedLesson`의 행을 그대로 insert하므로 파일 수정 없이 변경된 행을 사용한다. 생성된 `lib/database.types.ts` 대신 실제 강의 조회에 쓰는 `LessonsDatabase`/`LessonRow` 타입만 수정했다.

검증 보조 파일은 `.verification/legacy-hashes.mjs`, `offline.cjs`, `vitest-local.config.mts`, `compare-source.mjs`, `source-comparison.json`과 `*-final.log`들이다. 기존 `.verification/main`과 `main.tar`는 시작 시 존재하던 비교 자료다. 의존성을 설치하거나 node_modules 연결을 바꾸지 않았다.

## 테스트와 실행 결과

모든 실행에서 외부 서비스 접근을 막기 위해 `.verification/offline.cjs`를 `NODE_OPTIONS=--require=...`로 적용했다. HTTP(S), TCP/TLS, fetch를 차단하고 Next 텔레메트리를 껐다. 테스트의 공급자·DB는 모의 객체이며 실제 ElevenLabs·DB·스토리지를 호출하지 않았다. 환경변수 값은 출력하지 않았다.

| 명령 | 결과 | 근거 |
|---|---|---|
| `npm run test` | 종료 코드 1. 테스트 수집 전 시작 오류, 실행된 테스트 0 | Vite 기본 설정 로더가 연결된 `node_modules/.vite-temp`에 쓰려다 EPERM. 이 쓰기에 권한을 추가하지 않음 |
| `npm run test -- --configLoader native --config .verification/vitest-local.config.mts` | 종료 코드 0. **131 파일, 1,320 테스트 성공, 실패 0** | `.verification/test-final.log`. 원래 테스트 설정을 상속하고 설정 로더 및 캐시 위치만 변경 |
| `npm run lint` | 종료 코드 0. ESLint 오류 0, 경고 21 | `.verification/lint-final.log` |
| 내부 main 사본에서 `npm run lint` | 종료 코드 0. ESLint 경고 21 + Next workspace-root 경고 1 | `.verification/lint-baseline-final.log`. ESLint 경고 내용은 동일 |
| `npm run build` | 종료 코드 1. webpack 컴파일 실패 | `.verification/build-final.log`. 기존 `components/studio/font.ts`의 Google Fonts `Poor Story` 다운로드를 오프라인 차단기가 막음 |
| 내부 main 사본에서 `npm run build` | 종료 코드 1. 같은 폰트 다운로드 단계에서 실패 | `.verification/build-baseline-final.log`. 기존 사본에서도 동일 조건 재현 |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --project .verification/tsconfig.check.json` | 종료 코드 0. 진단 0 | `.verification/types-final.log`. 프로젝트 설정을 상속하고 검증용 main 사본을 제외. 완성 빌드 성공을 대신하지 않음 |

기본 test 명령 실패를 통과로 바꾸어 적지 않았다. 보조 설정은 `.verification/vite-cache`를 사용하며 연결된 node_modules의 임시 설정 경로를 사용하지 않는다. 빌드 실패를 해결하려고 스튜디오나 폰트 설정을 수정하지 않았다.

### 추가된 테스트가 확인하는 것

- 목소리 없는 행과 `voice:null` 모두 변경 전의 문자열 해시 경로를 탄다. 기존 테스트의 단일 고정값과 전체 집계값을 유지하고, 각 문장 ID/해시까지 상수와 대조하도록 보강했다.
- 신규 객체 목소리의 `id`, `stability`, `similarity_boost`, `style`, `speed`를 각각 하나씩 바꾸면 해시가 달라진다. JSONB의 키 순서만 바뀌면 같아야 한다.
- 한 버전의 모든 생성 문장에 같은 도장 목소리와 설정이 전달된다. 환경 목소리가 바뀌어도 도장 버전 해시는 유지된다.
- 레거시 요청 설정은 기존 네 항목과 동일하고 speed를 새로 끼워 넣지 않는다. 도장 목소리는 speed까지 전달한다.
- 교수 ID만 있는 시드, 교수·목소리 모두 있는 시드, 교수 없는 시드를 확인한다. `42703`/`PGRST204`는 “066 마이그레이션을 먼저 적용하세요”로 끝나며 재삽입하지 않는다.
- 실제 DB 대신 열 없는 객체를 돌려주는 모의 조회로 강의 열기/재생과 관리자 집계·생성 경로를 검사한다. `learn_lessons` 조회는 계속 `select('*')`다.
- 관리자 및 학습자 서버 액션에서 강의 버전 목소리를 전달하는 경로를 검사한다. 기존 인증·발행 상태·길이 갱신 조건을 바꾸지 않는다.

### 변경 전 해시의 출처

작업 폴더 내부 `.verification/main/lib/learn/lessons/audio.ts`의 기존 `audioHash` 함수 본문을 실행했다. 대본 변환도 그 사본의 `ttsScript`를 사용했다. 현재 코드로 기대값을 만들어 테스트한 것이 아니다. 31개 강의 JSON은 그 사본과 바이트가 같음을 확인했다.

- 단일 고정값: `6e9fed642760c593ceaed0f433fd18c911ad6d3ce6f4d52bc13ed7b8f06bb43e`
- 정렬된 616개 해시 배열의 SHA-256: `36e44ade4694e68e2d9105a6d226ff4102fff943f57bfde1ad08b0f198a45bec`
- 문장별 값: `lib/learn/lessons/legacy-audio-hashes.json`
- 기존 tar의 commit 주석: `1ea346a6e9dc1384359799ce9b240590e2b1fa1a`

Git 원본을 다시 열지 않았으므로 이 사본이 현재 main을 완전히 대표하는지와 현재 브랜치의 정확한 diff는 독립 확인하지 못했다. 사본 기준 결과와 현재 main 확인을 구분한다.

## 스스로 확인한 범위

- 등록부에는 지정한 교수 한 명만 있으며 자산 키와 출신·과거·세계관 서술이 없다.
- 네 호출부가 모두 `lessonVoice(row)`를 사용한다. 그 밖의 `audioHash`·`audioPlan` 기본 인수와 생성의 기본 목소리 경로도 같은 함수로 모았다. 직접 환경 목소리를 읽는 실행 코드는 이 함수 하나다.
- 기존 문자열 해시의 키·대본·모델 형식은 유지된다. 모델은 기존 `LESSON_MODEL`이다.
- `voice` 없는 기존 행은 환경 목소리를 계속 사용한다. 따라서 향후 환경값 자체를 바꾸면 미도장 행의 해시도 바뀌는 기존 특성은 남는다. A단계에서는 환경값을 바꾸거나 기존 행을 업데이트하지 않았다.
- 내부 사본 대비 기존 강의 JSON, 기존 마이그레이션, 스튜디오 컴포넌트, 의존성 파일과 시드 실행 스크립트는 수정하지 않았다. 067, 자산, 화면 요소를 만들지 않았다.
- 066은 두 nullable 열의 `ADD COLUMN IF NOT EXISTS`만 실행한다. 롤백은 주석이다.

## 확인하지 못한 것

- 실제 DB에서의 060·062 적용 상태, 066 적용 전후 재생과 관리자 화면. DB 접속과 마이그레이션 적용은 금지되어 수행하지 않았다.
- 실제 ElevenLabs 요청, 청취, 저장된 기존 음성의 실재 여부와 브라우저 재생. 모의 테스트 결과를 실서비스 확인으로 표현하지 않는다.
- 프로덕션 빌드 완료. 오프라인 폰트 실패 뒤의 단계는 실행되지 않았다.
- 현재 Git main과 사본의 동일성, Git 상태 전체. 원본 저장소 메타데이터 접근 금지 때문에 내부 사본만 비교했다.

## 지시문·스펙의 차이와 처리

1. 스펙 3-1 JSON 예시에는 세 자산 키가 있지만 모두 선택 항목이며 A단계 지시문은 생략을 요구한다. A단계 범위에 따라 키를 아예 넣지 않았다. 모순으로 보지 않는다.
2. 스펙 3-2의 “교수가 없거나 voice가 없으면 null”은 A단계 상세 지시대로 해석했다. 교수가 있고 voice만 없으면 `professor_id='maren'`, `voice=null`이다. 교수도 없으면 둘 다 null이다.
3. 스펙 4의 미적용 DB 호환은 읽기/재생 경로에 적용한다. 새 열을 쓰는 시드는 상세 지시대로 명시적인 066 안내 오류로 종료한다. 열을 빼고 재시도하지 않는다.
4. 스펙 4의 060·062 원격 적용 상태 사전 확인은 받지 못했다. 접속 금지에 따라 원격 확인을 대신 수행하지 않았으며 기존 머리말을 고치지 않았다. 대표 확인 사항으로 남긴다.
5. 스펙 8의 067·스튜디오 자산 테스트는 D/C단계이므로 추가하지 않았다.
6. 표준 test 실행이 임시 파일 권한 때문에 실패해 보조 로더·캐시 설정으로 전체 테스트를 실행했다. 코드나 의존성 설치로 우회하지 않았다. 현재 main 직접 비교 대신 작업 폴더 내부 기존 사본을 비교한 한계를 위에 명시했다.

## 대표가 할 일

1. 060·062 실제 적용 여부와 현재 main/작업 트리 차이를 확인한다. 기존 파일 머리말이 실제와 다르면 별도 정정 여부를 판단한다.
2. 검수 후, DB 규칙에 따라 적용 직전 백업을 확보하고 **066을 직접 적용**한다. 이 보고서 시점에는 미적용이다. 적용 후 적용일·적용자 기록을 실제 사실로 갱신한다.
3. 실제 환경에서 기존 강의 열기·재생·관리자 집계가 유지되는지 확인한다. 066 이후 신규 draft 시드는 교수 ID/목소리 도장을 확인한다. 본 작업에서는 시드하지 않았다.
4. 폰트 의존성이 충족되는 승인된 빌드 환경에서 정식 빌드를 확인한다.
5. 목소리 선택·비용 승인·새 버전 생성과 발행은 B단계에서 별도 진행한다. 이번에는 기존 환경 목소리나 발행 행을 바꾸지 않는다.
