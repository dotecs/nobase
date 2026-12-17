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

## 대학 로고 (2026-12-13)

`public/transferdesk/logos/`에 대학마다 교표 파일을 하나씩 둔다. 파일 이름은 `content/transferdesk/crosstab/meta.ts`의 `logo` 값이다. 파일은 받은 그대로이고 고치지 않았다. 교차표 머리칸, 학교 목록, 학교 페이지 제목에 쓴다.

| 대학 | 파일 | 받은 곳 | 그곳에 적힌 이용 조건 |
| --- | --- | --- | --- |
| 건국대 | konkuk.svg | 영문 위키백과 `File:Konkuk University logo.svg` | 비자유(공정 이용) |
| 경희대 | khu.png | 영문 위키백과 `File:Kyung Hee University emblem.png` | 비자유(공정 이용) |
| 고려대 | korea.svg | 영문 위키백과 `File:Korea University Global Symbol.svg` | 비자유(공정 이용) |
| 서강대 | sogang.png | 영문 위키백과 `File:Sogang University emblem.png` | 비자유(공정 이용) |
| 서울시립대 | uos.svg | 위키미디어 공용 `File:University of Seoul.svg` | 퍼블릭 도메인 표기 |
| 성균관대 | skku.svg | 영문 위키백과 `File:Sungkyunkwan University seal.svg` | 비자유(공정 이용) |
| 연세대 | yonsei.svg | 영문 위키백과 `File:YonseiUniversityEmblem.svg` | 비자유(공정 이용) |
| 중앙대 | cau.svg | 위키미디어 공용 `File:Logo of Chung-Ang University.svg` | 퍼블릭 도메인 표기 |
| 한양대 | hanyang.svg | 영문 위키백과 `File:Hanyang University new UI.svg` | 비자유(공정 이용) |
| 홍익대 | hongik.svg | 위키미디어 공용 `File:Hongik emblem.svg` | 퍼블릭 도메인 표기 |
| 동국대 | dongguk.svg | 영문 위키백과 `File:Dongguk University logo.svg` | 비자유(공정 이용) |
| 서울대 | snu.svg | 영문 위키백과 `File:Seoul national university emblem.svg` | 비자유(공정 이용) |
| 세종대 | sejong.svg | 영문 위키백과 `File:Sejong University logo.svg` | 비자유(공정 이용) |
| 숭실대 | ssu.png | 위키미디어 공용 `File:Logo of soongsil university.png` | 퍼블릭 도메인 표기 |
| 이화여대 | ewha.svg | 영문 위키백과 `File:Ewha Womans University logo.svg` | 비자유(공정 이용) |
| 가천대 | gachon.jpg | 위키미디어 공용 `File:Gachonemblem.jpg` | CC BY-SA 4.0 표기 |
| 경기대 | kyonggi.svg | 위키미디어 공용 `File:Logo of Kyonggi University.svg` | 퍼블릭 도메인 표기 |
| 단국대 | dankook.svg | 영문 위키백과 `File:Dankook University emblem.svg` | 비자유(공정 이용) |
| 인하대 | inha.svg | 영문 위키백과 `File:Inha University.svg` | 비자유(공정 이용) |
| 한양대 ERICA | hanyang.svg | 한양대와 같은 파일 | 비자유(공정 이용) |
| 강원대 | kangwon.svg | 위키미디어 공용 `File:Logo of kangwon national university.svg` | 퍼블릭 도메인 표기 |
| 경북대 | knu.jpg | 위키미디어 공용 `File:Knuemblem00.jpg` | CC BY 4.0 표기 |
| 부산대 | pusan.svg | 영문 위키백과 `File:Pusan National University logo.svg` | 비자유(공정 이용) |
| 충북대 | chungbuk.png | 영문 위키백과 `File:Logo for Chungbuk University.png` | 비자유(공정 이용) |
| 아주대 | ajou.png | 대표가 직접 준 그림 파일(2026-12-14) | 출처·이용 조건 확인 못 함 |

2차 학교 15곳은 2026-12-14에 받았다. 강원대·경기대 파일은 가로로 긴 로고다.

교표는 모두 각 대학의 상표다. 대학에 사용 허락을 받지는 않았다. 각 대학 공식 UI 규정과 대조하지 않았다.

## 2차 자료 (2026-12-14)

학교 15곳을 더해 25곳이 됐다. 공개 상태는 바꾸지 않았다(`crosstab` published, `majorTable` draft).

**자료**
- 1차 CSV(`content/transferdesk/crosstab/*.csv`)는 그대로다. 2차는 `content/transferdesk/crosstab/batch2/`에 있고 `lib/transferdesk/crosstab.ts`가 두 벌을 이어 읽는다.
- 2차는 `node scripts/transferdesk/build-crosstab-batch2.mjs [자료 폴더]`가 만든다. 자료 폴더(기본 `../nobase/docs/marketing/content/transferdesk-data`)의 `batch2/`와 `batch2-supplement/<학교>/`를 읽고, `review/corrections.json`(고친 칸: 이전 값·새 값·출처·쪽·까닭)과 `review/holds.json`(공개를 미룬 줄)을 덧입힌다. 원본은 고치지 않고, 고침 기록의 이전 값이 원본과 다르면 멈춘다.
- `batch2/pending.csv`는 공개를 미룬 줄의 열쇠와 까닭만 담는다(값 없음). 근거 그림과 대조하지 못한 줄(confidence가 '그림 대조함'이 아닌 줄)도 자동으로 여기로 간다.
- `review/notes.json`은 화면의 "알아 둘 점"이다. CSV의 note 칸은 화면에 내지 않는다.
- 학교 목록과 자료가 없는 학교(`pendingSchools`)는 `content/transferdesk/crosstab/meta.ts`에 있다.

**처리 규칙**
- 모집인원·지원 인원·경쟁률은 문자열 그대로 둔다. "공동", "최대", "이내", 세부 전형별 값("일반전형 5; 자동차특성화전형 2")을 더하거나 나누지 않는다.
- 경쟁률은 원문의 ": 1"만 떼어 보인다. 원문에 없으면 "경쟁률 원문에 없음"이라고 적고 지원 인원만 싣는다. 지원 인원이 빈칸·–인 줄은 0으로 바꾸지 않는다.
- 총계 줄(`(전형 전체)`)은 표 맨 아래에 따로 두고 교차표에는 넣지 않는다.
- 캠퍼스가 여럿이면 모집인원·경쟁률 표를 캠퍼스별로 나눈다. 줄이 40개를 넘는 표는 접어 둔다.
- 요건이 없는 학교는 숫자만 싣는다. 과목 조합에는 요건이 있는 줄만 들어가므로 '필기시험 없음'에도 들어가지 않는다. 필기 칸에 과목이 적혀 있는데 정해 둔 과목 이름이 없으면 '전공·그 밖'이다.
- 공인어학 쓰임에 '필수 제출'을 더했다(최저 점수와 배점 없이 내기만 하는 경우).
- `unitKey`는 가운뎃점(·ㆍ‧)과 마침표, 공백을 지운다. 그 밖의 차이(괄호, 하이픈)는 다른 이름으로 본다. 교차표에서 모집인원 줄과 이어지지 않는 경쟁률 줄은 붙이지 않고 `unmatched`로 센다.
- 학과 묶음 규칙을 넓혔고 '소방·방재·안전' 줄을 더했다. 모집단위 이름 1,428개 가운데 '그 밖'은 28개다.
- 주소 `/univ/<slug>`는 하이픈을 받는다(`hanyang-erica`).

**교표**: 25곳 모두 파일이 있다. 파일이 없는 학교를 더하면 이름 첫 글자를 둥근 칸에 적는다.

**검수 기록**: `C:\microSaas\nobase\docs\marketing\content\transferdesk-crosstab-review-2.md`.

