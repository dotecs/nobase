# 환승안내소 학교·학과 교차표 구현 기록

2026-12-11 · 브랜치 `claude/transferdesk-crosstab` · 기준 `3953f20` (origin/main)

## 범위

- `/univ`: 학교 열 곳 목록. 학교마다 줄 수, 모집인원 자료가 있는 학년도, 경쟁률 자료가 있는 학년도.
- `/univ/<학교>`: 2027학년도 모집단위별 표(계열, 일반·학사 모집인원, 필기 과목, 공인 성적), 전형 방식과 수학 시험(같은 내용은 한 번만 적고 해당 계열을 붙임), 지원 자격(접힘), 모집인원 다섯 해, 지난 경쟁률, 출처.
- `/exam-subjects`: 필기 과목 조합 19가지별 학교·모집단위 목록.
- 기획서의 `/major/<학과군>`은 만들지 않았다. 학과군을 묶는 기준이 아직 없다.

## 자료

- `content/transferdesk/crosstab/`의 CSV 네 개(requirements 724줄, quota 2,568줄, competition 1,208줄, sources 42줄). `C:/microSaas/nobase/docs/marketing/content/transferdesk-data/`의 검수본을 그대로 복사했다. 고칠 때는 그쪽을 근거 그림과 대조해 고친 뒤 다시 복사한다.
- `lib/transferdesk/crosstab.ts`가 빌드 때 읽고 검사한다. 빈칸, 모르는 학교, 없는 출처, 겹친 줄, 숫자도 "원문에 없음"도 아닌 경쟁률이 있으면 빌드가 멈춘다. 새 의존성은 없다(CSV 읽기는 직접 둠).
- 요강과 경쟁률 표는 같은 모집단위를 가운뎃점·띄어쓰기만 다르게 적는다(24줄). 학년도 사이를 잇는 열쇠는 단과대를 빼고 모집단위 이름에서 가운뎃점과 공백을 지운 것이다. 이름이 바뀐 모집단위는 잇지 않는다.
- CSV의 `note`, `page`, `confidence` 칸은 화면에 내지 않는다. `note`에는 자료를 옮긴 사람의 작업 메모가 섞여 있다.
- 숫자만 적힌 칸에는 단위를 붙여 보여 준다(7 → 7배수, 25 → 25문항, 2 → 2명). 값은 바꾸지 않는다.

## 공개 상태 (2026-12-13 공개)

- `content/transferdesk/crosstab/meta.ts`의 `status`가 `published`다. 메뉴에 "학교별 전형"이 있고 sitemap에 12개 주소가 들어간다.
- 내리려면 `status`를 `draft`로 바꾼다. 그러면 운영에서 세 주소가 404가 되고 메뉴와 sitemap에서 빠진다.

## 기존 파일 변경

- `lib/transferdesk/routing.ts`: 공개 주소에 `/univ`, `/univ/<소문자>`, `/exam-subjects` 추가.
- `lib/transferdesk/seo.ts`: 공개 상태일 때 sitemap에 추가, 위치 표시용 구조화 데이터.
- `components/transferdesk/Shared.tsx`: 메뉴 항목(공개 상태일 때만), 위치 표시에 상위 항목.
- `components/transferdesk/transferdesk.module.css`: 표·접힘·가로 스크롤 표 스타일.
- nobase 쪽 파일, middleware, DB는 건드리지 않았다.

## 검증

- `npx tsc --noEmit` 통과. `npx next lint`(환승안내소 폴더) 경고·오류 없음.
- `npx vitest run`: 153파일 1,543테스트 통과. 교차표 테스트 15개 포함(자료 줄 수, CSV 읽기, 검사 규칙, 경쟁률↔모집인원 이음, 과목 분류, 학교별 페이지 렌더, 초안 차단).
- `VERCEL_ENV=preview`와 `production` 빌드 통과(Supabase 값은 가짜 값). preview는 `/td/univ`와 학교 10곳, `/td/exam-subjects`가 정적으로 만들어지고, production은 `/td/univ`·`/td/exam-subjects`가 404, 학교 페이지는 만들어지지 않으며 sitemap에 없다.
- 로컬 개발 서버에서 1280폭과 375폭으로 `/td/univ`, `/td/univ/yonsei`, `/td/univ/skku`, `/td/univ/khu`, `/td/exam-subjects`를 열어 봤다. 페이지 가로 넘침 0. 다섯 해 표는 표 안에서 가로로 민다.
- 하지 않은 것: 밝은 화면 확인(기기가 어두운 화면이었다), JS 차단 확인, 화면 낭독기, 실제 도메인에서의 확인.
- 학교 페이지 HTML은 111KB(홍익대)~546KB(건국대)다.

## 대학 × 학과 교차표 (2026-12-13)

- `/table`: 가장 최근 학년도(2027). 가로는 대학, 세로는 학과 묶음. 칸에는 그 대학의 해당 모집단위를 요강 표기대로 모두 적고, 일반·학사 모집인원과 대학이 공개한 경쟁률을 붙인다.
- `/table/<학년도>`: 2026, 2025, 2024, 2023. 모집요강을 확인한 대학만 열로 나온다(지난 해는 건국대·경희대·고려대·연세대·한양대).
- 학과 묶음은 `lib/transferdesk/majors.ts`의 규칙이 모집단위 이름으로 정한다. 묶음 56개(공학 12, 자연과학 9, 인문 10, 사회·상경 13, 교육 2, 의약·보건 4, 생활과학 2, 예술·체육 3, 그 밖 1). 환승안내소가 정한 것이고 대학이나 교육부의 분류가 아니다. 이 점을 화면에 적었다.
- "○○학부 △△전공", "○○학부(△△)"처럼 전공이 따로 적혀 있으면 전공 이름을 먼저 본다. 어느 규칙에도 안 맞는 모집단위는 "자유전공·융합·그 밖" 줄에 간다(지금 6개).
- 숫자는 더하지 않는다. 한 칸에 모집단위가 여럿이면 각각 적는다.
- 공개 상태는 `content/transferdesk/crosstab/meta.ts`의 `majorTable.status`가 따로 정한다. 지금은 `draft`다.
- 검증: 테스트 32개(묶음 예시, 모든 모집인원 줄이 표에 한 번씩 나오는지, 경쟁률 줄이 모두 모집인원 줄에 붙는지, 주소, 공개 경계). 전체 154파일 1,575테스트, 린트, preview·production 빌드 통과. 로컬에서 1280폭·375폭 확인.
