# 작업 명세서: SSIT 정보 페이지 구현

- 실행: Codex / 검수: Claude / 작성일: 2026-12-16
- 작업 브랜치: `codex/ssit-info` (`claude/ssit-info-pages-739679`에서 분기)
- 배경과 사실 확인표: [spec-ssit-info.md](spec-ssit-info.md). **화면 구조와 문구는 이 명세서가 우선이고, 사실의 값과 출처는 기획안 5장이 우선이다.** 둘이 어긋나면 고르지 말고 보고한다.
- 이 저장소는 공개 상태다. 수강생 정보, 운영 수치, 환경 변수 값을 파일·주석·커밋·보고서에 적지 않는다.

## 1. 만들 것

nobase911.com 안에 공개 페이지 5쪽을 만든다. 화면은 블로그 글이 아니라 **환승안내소(`/td`)와 같은 자료실 형식**이다.

| 주소 | 페이지 | 처음 상태 |
|---|---|---|
| `/ssit` | 허브. 기본 정보의 짧은 답과 전체 질문 목록 | `draft` |
| `/ssit/program` | 학사과정과 재학 생활 | `draft` |
| `/ssit/admission` | 지원 자격과 전형 | `draft` |
| `/ssit/prepare` | 준비 전에 알아 둘 것 | `draft` |
| `/ssit/facts` | 사실 확인표. 모든 항목의 값, 기준, 출처를 한 표로 | `draft` |

전부 `draft`로 낸다. 공개 전환은 사용자가 글을 검수한 뒤 따로 한다.

하지 않는 것:
- DB 조회와 변경, 로그인 상태 읽기, 새 의존성, 관리자 화면
- 꼬리말·상단 메뉴·과정 FAQ에서 `/ssit`로 가는 링크(공개할 때 따로 넣는다)
- 운영 집계, 계약학과 비교, 면접 준비 내용
- 로고, 교표, 사진, 새 이미지, 애니메이션, 다크 모드

## 2. 먼저 읽을 파일

읽기만 한다. 이 파일들은 고치지 않는다.

- `components/transferdesk/transferdesk.module.css`: 색, 상자, 표, 반응형 규칙의 원본
- `components/transferdesk/Shared.tsx`: 머리, 왼쪽 목록, 꼬리, 현재 위치
- `components/transferdesk/Hub.tsx`의 `Boards`, `Hub`: 허브 배치
- `components/transferdesk/Crosstab.tsx`의 `UnivPage`: 상세 페이지 배치. **상세 페이지는 `GuidePage`가 아니라 `UnivPage`를 따른다.**
- `app/(transferdesk)/td/layout.tsx`, `lib/transferdesk/settings.ts`, `lib/transferdesk/seo.ts`
- 실제 화면: https://transferdesk.net/ , https://transferdesk.net/univ/skku

`components/transferdesk/`, `lib/transferdesk/`, `content/transferdesk/`에서 **import하지 않는다.** 담당이 다른 코드라 한쪽을 고칠 때 다른 쪽이 바뀌면 안 된다. 필요한 CSS 규칙만 새 파일로 옮겨 적고 변수 이름은 `--si-`로 바꾼다. 쓰지 않는 규칙(노선도, 달력, 교차표, 게시판)은 옮기지 않는다.

## 3. 파일

새로 만드는 파일:

| 파일 | 내용 |
|---|---|
| `content/ssit/facts.ts` | 출처와 사실(5장) |
| `content/ssit/pages.ts` | 페이지 상태와 문구(6장) |
| `lib/ssit/content.ts` | 조회, 공개 판정, 내용 검사 |
| `lib/ssit/seo.ts` | 메타데이터, 구조화 데이터, 공개 주소 목록 |
| `lib/ssit/*.test.ts(x)` | 테스트(8장). vitest는 `lib/` 아래만 실행한다 |
| `components/ssit/` | `Shell.tsx`, `Hub.tsx`, `DetailPage.tsx`, `FactsPage.tsx`, `FactTable.tsx`, `ssit.module.css` |
| `app/(ssit)/ssit/layout.tsx` | 머리, 왼쪽 목록, 꼬리 |
| `app/(ssit)/ssit/page.tsx`, `[slug]/page.tsx`, `facts/page.tsx` | 화면 |
| `app/(ssit)/ssit/not-found.tsx` | 같은 틀의 404 |

고치는 기존 파일은 `app/sitemap.ts` **하나뿐**이다. import 1줄과 반환값의 펼침 1개만 더한다. 그 밖에 고쳐야 할 파일이 생기면 고치지 말고 멈춰서 보고한다.

`(main)` 그룹에 넣지 않는다. 거기에는 nobase 꼬리말이 붙는다.

## 4. 화면

### 4.1 공통 틀

- 색, 글자 크기, 모서리(4px, 2px), 경계선, 최대 폭 1120px은 환승안내소 값을 그대로 쓴다. 그림자는 쓰지 않는다. 항상 밝은 화면이다(`color-scheme: light`).
- 머리: 흰 줄에 글자 로고 `SSIT HUB`와 옆의 작은 글 `노베이스구조대가 정리한 비공식 정보`. **이 글은 375px에서도 보여야 한다.**
- 파란 메뉴 줄: `기본 정보`(`/ssit`), `학사과정`, `지원과 전형`, `준비하기`, `사실 확인표`. 현재 페이지에 `aria-current="page"`와 구분되는 배경을 둔다. 719px 이하에서는 `<details>` 메뉴로 바꾼다.
- 왼쪽 목록(1100px 이상): 소제목 `안내` 아래 위 다섯 항목, 소제목 `바로가기` 아래 `무료 강의`(`/free`), `노베이스구조대`(`/`).
- 공개되지 않은 페이지는 메뉴와 왼쪽 목록에서 뺀다.
- 꼬리: `운영 노베이스구조대`, 이용약관(`/terms`), 개인정보처리방침(`/privacy`), 문의(`content/contact.ts`), 사업자 정보(`components/Footer/Footer.tsx`와 같은 값), `© {올해} NOBASE`. 그 위에 안내 문구(4.2)를 한 번 더 적는다.
- 검토 화면(운영이 아닌 환경)에는 맨 위에 `검토용 화면입니다. 공개 전 페이지도 함께 표시합니다.`를 띄운다.
- 본문 건너뛰기 링크와 초점 표시를 둔다. 서버 컴포넌트로만 만들고 `'use client'`를 쓰지 않는다.

### 4.2 안내 문구 (모든 페이지)

> 삼성전자나 삼성전자공과대학교가 운영하는 페이지가 아닙니다. 노베이스구조대가 공개 자료를 확인해 정리했습니다. 지원 전에는 반드시 그해 공식 모집 공고를 확인하세요.

허브에서는 소개 상자 안에, 나머지 페이지에서는 `UnivPage`의 `Caution` 자리에 둔다. 아래에 `마지막으로 확인한 날 {그 페이지 사실의 checkedAt 중 가장 늦은 날}`을 붙인다.

### 4.3 허브 `/ssit`

900px 이상에서 본문과 오른쪽 280px의 두 칸, 그 아래에서는 한 칸.

본문:
1. 소개 상자: h1, 정의 문단(6.1), 안내 문구
2. 상자 `① 기본 정보`: 질문과 짧은 답을 바로 보인다(6.1). 답마다 표시와 출처 링크를 붙인다
3. 상자 `② 학사과정`, `③ 지원과 전형`, `④ 준비하기`: 한 줄이 질문 하나이고 해당 페이지의 `#구역`으로 간다. 줄 오른쪽에는 6장의 `짧은 값`을 적는다. 값이 없는 항목은 `확인 중`
4. 공개되지 않은 페이지의 줄은 링크 없이 `준비 중`으로 적는다

번호 표지 색은 환승안내소의 1~4번 색을 쓴다. 색만으로 뜻을 전하지 않는다.

오른쪽:
1. `한눈에 보기`: 신입 기간, 편입 기간, 학기제, 학위, 모집 횟수를 이름과 값으로
2. `확인 중인 항목`: `status: 'pending'`인 사실의 이름. `/ssit/facts#pending`으로 연결
3. `표시의 뜻`: 4.5의 네 가지
4. `무료 강의`: `수학을 처음부터 다시 시작한다면 · 무료 강의 보기`(`/free`)

### 4.4 상세 페이지

`UnivPage`의 순서를 따른다.

1. 현재 위치: `SSIT HUB › {메뉴 이름}`
2. h1, 소개 문장
3. 안내 문구와 확인한 날
4. 상태 요약(`dl`): 6장에 적은 항목
5. 구역으로 가는 작은 링크들. 마지막은 `출처`
6. 구역마다: 질문형 h2 → 답 한 문단 → 사실 표 → 필요하면 덧붙임
7. `출처와 확인 날짜`: 이 페이지의 사실이 쓴 출처만. 외부 링크는 이 목록에만 두고, 표의 출처 이름은 이 목록의 `#src-{id}`로 간다
8. 무료 강의 상자

답 문단은 접거나 탭 뒤에 숨기지 않는다.

### 4.5 사실 표와 표시

열은 `항목 | 내용 | 기준 | 표시 | 출처`다. 719px 이하에서는 환승안내소의 `cardTable`처럼 항목마다 카드로 바꾸고 칸 이름을 보인다. 가로 스크롤로 해결하지 않는다.

| status | 화면 글자 | 뜻 |
|---|---|---|
| `confirmed` | 공식 확인 | 회사 공식 매체나 법령 원문에서 확인한 내용 |
| `past` | 공식 확인(과거) | 공식 자료지만 2년이 넘었거나 지난 시점의 설명 |
| `press` | 언론 보도 | 보도로만 확인한 내용 |
| `pending` | 확인 중 | 믿을 만한 공개 근거를 찾지 못한 항목 |

`pending`의 내용 칸은 `확인 중`이다. 이유가 있으면 작은 글씨로 덧붙인다. 빈칸이나 `없음`으로 적지 않는다.

### 4.6 사실 확인표 `/ssit/facts`

- 메뉴 이름 `사실 확인표`, title과 h1 `SSIT 사실 확인표`
- description: `SSIT의 학위, 과정 기간, 지원과 전형에 관한 사실을 기준 시점, 출처, 확인 상태와 함께 한 표로 모았습니다.`
- 소개: `이 안내에 쓴 사실을 한 표에 모았습니다. 항목마다 기준 시점과 출처를 적었고, 근거를 찾지 못한 항목은 확인 중으로 남겼습니다.`
- 상태 요약: 전체 항목 수, 표시별 항목 수, 마지막으로 확인한 날. 숫자는 데이터에서 센다
- 구역: `#org` 기관과 학위, `#program` 학사과정, `#admission` 지원과 전형, `#pending` 확인 중인 항목, `#sources` 출처. `pending`은 `#pending`에만 싣고 다른 구역에서 되풀이하지 않는다
- 표는 모두 `facts.ts`에서 만든다. 이 페이지에만 있는 값을 쓰지 않는다

## 5. 데이터

```ts
export type SourceKind = 'official' | 'law' | 'press';
export type Source = { id: string; kind: SourceKind; publisher: string; title: string; date?: string; url: string };
export type FactStatus = 'confirmed' | 'past' | 'press' | 'pending';
export type Fact = {
  id: string; group: 'org' | 'program' | 'admission';
  label: string;
  value: string | null;   // pending이면 null
  short?: string;         // 허브 줄 오른쪽과 '한눈에 보기'에 쓰는 짧은 값
  basis: string | null;   // 기준 시점. pending이면 null
  status: FactStatus; sources: string[]; checkedAt: string; note?: string;
};
```

### 5.1 출처

주소와 날짜는 기획안 5.5를 그대로 옮긴다. 주소를 줄이거나 새로 찾지 않는다.

| id | 기획안 | kind | publisher | title |
|---|---|---|---|---|
| `samsung-2026` | S1 | official | 삼성전자 | 지속가능경영: 외부 양성 및 사내 대학·대학원 |
| `newsroom-2022` | S2 | official | 삼성전자 반도체 뉴스룸 | SSIT 소개 |
| `newsroom-2024` | S3 | official | 삼성전자 반도체 뉴스룸 | SSIT 졸업생이 전하는 이야기 |
| `newsroom-2023` | S4 | official | 삼성전자 반도체 뉴스룸 | 우수 학사 졸업생 인터뷰 |
| `law-32` | L1 | law | 국가법령정보센터 | 평생교육법 제32조 |
| `decree` | L2 | law | 국가법령정보센터 | 평생교육법 시행령 제35~46조 |
| `imaeil-2004` | P1 | press | 매일신문 | 2004-12-06 보도 |
| `dnews-2025` | P3 | press | 대한경제 | 2025-09-19 보도 |
| `mt-2022` | P4 | press | 머니투데이 | 2022-09-30 보도 |
| `edaily-2011` | P5 | press | 이데일리 | 2011-03-03 보도 |
| `etnews-2007` | P6 | press | 전자신문 | 2007-11-08 보도 |

S5, P2, P7은 쓰지 않는다.

### 5.2 사실

`checkedAt`은 모두 `2026-12-16`이다. `[ ]`는 `short` 값이다.

**org**

| id | label | value | basis | status | sources |
|---|---|---|---|---|---|
| `name` | 정식 명칭 | 삼성전자공과대학교(SSIT, Samsung Institute of Technology) | 2026년 | confirmed | samsung-2026 |
| `operator` | 운영 | 삼성전자 [삼성전자] | 2026년 | confirmed | samsung-2026 |
| `history` | 연혁 | 1989년 반도체 사내 기술대학으로 시작해 2001년 정규 대학으로 승인 | 2026년 회사 설명 | confirmed | samsung-2026 |
| `system` | 사내대학 제도 | 교육부장관의 인가를 받으면 전문대학 또는 대학 졸업자와 동등한 학력·학위가 인정되는 평생교육시설 | 2026-12-03 시행 법령 | confirmed | law-32 |
| `ssit-system` | SSIT의 인가 근거 | 사내대학 제도에 따라 설치 인가를 받았다는 보도 | 2004년 | press | imaeil-2004 |
| `degree` | 학부 학위 | 교육부가 인정하는 정규 학사학위 [정규 학사학위] | 2022년 | past | newsroom-2022 |
| `law-change` | 제도 변경 예정 | 2027-01-17부터 사내대학 제도에 대학원 형태가 더해짐 | 2026-05-19 개정 | confirmed | law-32 |

`law-change`의 note: `SSIT에 어떤 영향이 있는지는 확인하지 못했습니다.`

**program**

| id | label | value | basis | status | sources |
|---|---|---|---|---|---|
| `terms` | 학기제 | 1년 3학기 [1년 3학기] | 2022년 | past | newsroom-2022 |
| `law-terms` | 법령상 학기 | 매 학년도 2학기 또는 3학기, 학기마다 15주 이상 | 2026-12-03 시행 법령 | confirmed | decree |
| `years-new` | 신입생 과정 기간 | 8학기, 약 2년 8개월 [약 2년 8개월] | 2022·2024년 | past | newsroom-2022, newsroom-2024 |
| `years-transfer` | 편입생 과정 기간 | 5학기, 약 1년 8개월 [약 1년 8개월] | 2022·2024년 | past | newsroom-2022, newsroom-2024 |
| `major` | 학부 전공 | 반도체공학 전공 [반도체공학] | 2022년 | past | newsroom-2022 |
| `fields` | 학사과정 분야 | 공정/설비, 인프라 등 반도체와 디스플레이 분야 | 2026년 | confirmed | samsung-2026 |
| `tracks` | 트랙 | 공통 필수 과목에 인프라·디스플레이·설비 3개 트랙 | 2024년 졸업생 설명 | past | newsroom-2024 |
| `work` | 재학 중 근무 | 학업 기간에 현업을 병행하지 않았다는 졸업생 설명 [졸업생 설명 있음] | 2024년 | past | newsroom-2024 |
| `campus` | 배우는 곳 | 수원 성균관대 캠퍼스와 기흥 캠퍼스 [수원·기흥] | 2022년 | past | newsroom-2022 |
| `tuition-law` | 법령상 교육비 | 고용주가 부담하는 것이 원칙 [고용주 부담 원칙] | 2026-12-03 시행 법령 | confirmed | law-32, decree |
| `tuition` | SSIT 등록금 | 등록금이 없다는 보도 | 2022년 | press | mt-2022 |
| `graduate` | 사내 기술대학원 | 성균관대 반도체디스플레이공학과와 DMC공학과 [성균관대 2개 학과] | 2026년 | confirmed | samsung-2026 |
| `graduate-degree` | 대학원 학위 | 성균관대 학위를 받는다는 보도 | 2025년 | press | dnews-2025 |

`work`의 note: `모든 재학생에게 같은 기준인지는 확인하지 못했습니다.`

**admission**

| id | label | value | basis | status | sources |
|---|---|---|---|---|---|
| `law-who` | 법령상 입학 대상 | 해당 사업장의 종업원, 그 사업장에서 일하는 다른 업체의 종업원, 하도급·협력업체의 종업원 등 | 2026-12-03 시행 법령 | confirmed | law-32 |
| `law-education` | 법령상 최소 학력 | 고등학교 졸업 또는 동등 학력. 2년제 학사학위과정은 전문대학 졸업 또는 동등 학력 [고졸 이상] | 2026-12-03 시행 법령 | confirmed | decree |
| `target-press` | 학사과정 대상 | 고졸·전문대졸 사원이라는 보도 | 2022년 | press | mt-2022 |
| `frequency` | 신입생 모집 횟수 | 매년 1회 [매년 1회] | 2022년 | past | newsroom-2022 |
| `exam` | 전형 요소 | 입학 시험과 면접 [시험과 면접] | 2023년 졸업생 글 | past | newsroom-2023 |
| `studied` | 졸업생이 준비한 과목 | 고등학교 수학·물리·화학을 다시 공부했다는 졸업생 설명 [졸업생 설명 있음] | 2023년 | past | newsroom-2023 |
| `past-recommend` | 예전의 부서장 추천 | 부서장 추천이 필요하다는 보도 | 2011년 | press | edaily-2011 |
| `past-prep` | 예전의 예비 과정 | 약 3개월(2007년 보도), 12주와 최종평가(2011년 보도) | 2007·2011년 | press | etnews-2007, edaily-2011 |
| `subjects` | 현행 필기 과목 | null | null | pending | |
| `requirements` | 근속 연수, 직급, 소속 부문 요건 | null | null | pending | |
| `schedule` | 올해 전형 일정 | null | null | pending | |
| `quota` | 모집 인원 | null | null | pending | |
| `transfer-rule` | 편입 지원 자격 | null | null | pending | |

`law-who`의 note: `법이 허용하는 범위이며 SSIT가 실제로 받는 범위와 다를 수 있습니다.`
`past-recommend`, `past-prep`의 note: `지금도 그런지는 확인하지 못했습니다.`
`subjects`의 note: `공식 과목표를 공개 자료에서 찾지 못했습니다.`

## 6. 문구

아래 문구를 그대로 쓴다. 다듬거나 새 사실을 더하지 않는다. 어색하거나 5장과 어긋나는 곳은 고치지 말고 보고한다. `updated`는 모두 `2026-12-16`이다.

### 6.1 허브

- title: `SSIT HUB - 삼성전자공과대학교(SSIT) 정보`
- description: `삼성전자 사내대학 SSIT의 학위, 과정 기간, 지원 자격과 전형을 출처와 함께 정리했습니다.`
- h1: `SSIT(삼성전자공과대학교) 정보를 출처와 함께 정리했습니다`
- 정의: `SSIT는 삼성전자가 임직원을 위해 운영하는 사내대학입니다. 정식 명칭은 삼성전자공과대학교이며, 1989년 반도체 사내 기술대학으로 시작해 2001년 정규 대학으로 승인됐습니다.`

`기본 정보` 상자:

| 질문 | 답 | 사실 |
|---|---|---|
| SSIT를 졸업하면 학위가 나오나 | 2022년 회사 설명에 따르면 교육부가 인정하는 정규 학사학위를 받습니다. | `degree` |
| SSIT는 어떤 제도로 운영되나 | 평생교육법에는 교육부장관의 인가를 받아 학력과 학위가 인정되는 사내대학 제도가 있습니다. 2004년 보도는 SSIT가 이 제도로 설치 인가를 받았다고 전했습니다. | `system`, `ssit-system` |
| 고등학생도 지원할 수 있나 | 사내대학은 해당 사업장에서 일하는 사람 등을 대상으로 하는 제도입니다. 재직하지 않는 고등학생이 일반 대학처럼 지원하는 곳이 아닙니다. | `law-who` |
| 앞으로 바뀌는 것이 있나 | 2027년 1월 17일부터 사내대학 제도에 대학원 형태가 더해집니다. SSIT에 어떤 영향이 있는지는 확인하지 못했습니다. | `law-change` |

나머지 상자의 줄은 6.2~6.4의 구역 제목과 `짧은 값`으로 만든다.

### 6.2 `/ssit/program`

- 메뉴 이름 `학사과정`, title과 h1: `SSIT 학사과정과 재학 생활`
- description: `SSIT 학사과정의 기간, 학위, 전공, 재학 중 근무, 학비를 기준 연도와 출처를 붙여 정리했습니다.`
- 소개: `입학하면 얼마나 다니고 무엇을 배우는지 회사의 공개 설명과 법령에서 옮겨 적었습니다. 2022년과 2024년 자료가 많으니 기준 연도를 함께 보세요.`
- 상태 요약: `years-new`, `years-transfer`, `terms`, `degree`

| 구역 id | h2 | 답 | 표 | 짧은 값 |
|---|---|---|---|---|
| `duration` | SSIT는 졸업까지 얼마나 걸리나 | SSIT 학사과정은 2022년 회사 설명 기준으로 1년 3학기제입니다. 신입생은 8학기로 약 2년 8개월, 편입생은 5학기로 약 1년 8개월을 다닙니다. | `terms`, `years-new`, `years-transfer`, `law-terms` | `years-new` |
| `degree` | SSIT를 졸업하면 어떤 학위를 받나 | 2022년 회사 설명에 따르면 교육부가 인정하는 정규 학사학위를 받습니다. | `degree`, `system` | `degree` |
| `major` | SSIT에서는 무엇을 전공하나 | 2022년 회사 설명에 나온 학부 전공은 반도체공학입니다. 2026년 설명은 학사과정 분야를 공정/설비, 인프라 등 반도체와 디스플레이 분야로 적었습니다. | `major`, `fields`, `tracks` | `major` |
| `work` | SSIT에 다니는 동안 일은 어떻게 하나 | 2024년 회사가 실은 글에서 한 졸업생은 학업 기간에 현업을 병행하지 않았다고 설명했습니다. 모든 재학생에게 같은 기준인지는 확인하지 못했습니다. | `work` | `work` |
| `campus` | SSIT 수업은 어디에서 하나 | 2022년 회사 설명에 나온 곳은 수원 성균관대 캠퍼스와 기흥 캠퍼스입니다. | `campus` | `campus` |
| `tuition` | SSIT 학비는 누가 내나 | 법령은 사내대학의 교육비를 고용주가 부담하는 것을 원칙으로 합니다. 2022년 보도는 SSIT에 등록금이 없다고 전했습니다. | `tuition-law`, `tuition` | `tuition-law` |
| `graduate` | 대학원 과정도 있나 | 삼성전자는 사내 기술대학원으로 성균관대 반도체디스플레이공학과와 DMC공학과를 개설했다고 설명합니다. | `graduate`, `graduate-degree` | `graduate` |

페이지 끝 링크: `재학 중 배우는 수학이 궁금하다면 · 뇌지컬 캠퍼스 수학 보기`(`/courses/n-campus-math`). 이 주소가 열리지 않으면 링크를 빼고 보고한다.

### 6.3 `/ssit/admission`

- 메뉴 이름 `지원과 전형`, title과 h1: `SSIT 지원 자격과 전형`
- description: `SSIT 지원 자격과 전형에서 공개 자료로 확인한 것과 모집 공고에서 확인할 것을 나눠 정리했습니다.`
- 소개: `현행 모집요강을 공개 자료에서 찾지 못했습니다. 확인한 내용과 공고에서 직접 확인할 내용을 나눠 적습니다.`
- 상태 요약: `frequency`, `exam`, `law-education`, `subjects`

| 구역 id | h2 | 답 | 표 | 짧은 값 |
|---|---|---|---|---|
| `who` | SSIT에는 누가 지원할 수 있나 | 법령상 사내대학은 해당 사업장의 종업원과 협력업체 종업원 등이 입학할 수 있습니다. SSIT가 정한 근속 연수, 직급, 소속 부문 요건은 확인하지 못했습니다. | `law-who`, `target-press`, `requirements` | `requirements` |
| `education` | SSIT 지원에 필요한 학력은 무엇인가 | 법령상 최소 학력은 고등학교 졸업 또는 동등 학력입니다. 2년제 학사학위과정은 전문대학 졸업 또는 동등 학력이 필요합니다. | `law-education`, `transfer-rule` | `law-education` |
| `frequency` | SSIT는 1년에 몇 번 뽑나 | 2022년 회사 설명에 따르면 신입생 모집은 매년 1회입니다. 올해 일정과 모집 인원은 확인하지 못했습니다. | `frequency`, `schedule`, `quota` | `frequency` |
| `exam` | SSIT 전형에는 무엇이 있나 | 2023년 회사가 실은 졸업생 글에는 입학 시험과 면접이 나옵니다. 현행 필기 과목은 확인하지 못했습니다. | `exam`, `subjects` | `exam` |
| `past` | 예전 보도에 나온 전형은 지금과 같은가 | 2007년과 2011년 보도에는 부서장 추천과 약 3개월의 예비 과정이 나옵니다. 지금도 그런지는 확인하지 못했으니 현행 기준으로 보지 마세요. | `past-recommend`, `past-prep` | 글자 `과거 보도` |
| `check` | 모집 공고에서 무엇을 확인해야 하나 | 아래 항목은 해마다 달라질 수 있으니 공고에서 직접 확인하세요. | 표 대신 목록 | 글자 `6개 항목` |

`check` 목록: `지원할 수 있는 소속과 근속 연수`, `신입과 편입의 학력 요건`, `필기 과목과 범위`, `접수, 시험, 면접, 발표 날짜`, `추천서 등 제출 서류`, `모집 인원`

### 6.4 `/ssit/prepare`

- 메뉴 이름 `준비하기`, title과 h1: `SSIT 준비 전에 알아 둘 것`
- description: `SSIT 준비 과목에 관한 졸업생 설명과 노베이스구조대 과정의 구성, 무료 강의를 정리했습니다.`
- 소개: `공식 과목표를 확인하지 못해, 졸업생의 공개 설명과 노베이스구조대 과정의 구성을 나눠 적습니다.`
- 상태 요약: `exam`, `studied`, `subjects`

| 구역 id | h2 | 답 | 표 | 짧은 값 |
|---|---|---|---|---|
| `subjects` | SSIT는 어떤 과목을 준비하나 | 2023년 회사가 실은 글에서 한 졸업생은 고등학교 수학, 물리, 화학을 다시 공부했다고 설명했습니다. 공식 과목표는 아니므로 그해 모집 공고를 확인하세요. | `studied`, `subjects` | `studied` |
| `course` | 노베이스구조대 과정은 어떻게 구성되나 | 노베이스구조대의 SSIT 준비 과정은 수학, 물리, 화학, 면접의 4개 영역이며 기초 수학 2주와 정규 과정 20주로 짜여 있습니다. SSIT가 정한 범위가 아니라 노베이스구조대가 정한 구성입니다. | 없음 | 글자 `4개 영역 · 22주` |
| `free` | 무료로 먼저 볼 수 있는 강의가 있나 | 수학 기초 무료 강의가 있습니다. 1강부터 5강까지는 로그인 없이 볼 수 있습니다. | 없음 | 글자 `로그인 없이 5강` |

`course` 끝 링크: `과정 소개 보기`(`/courses/n-training`). `free` 끝 링크: `무료 강의 보기`(`/free`).

`course`와 `free`에는 작은 글씨로 `노베이스구조대 안내`를 붙여 공식 사실과 구분한다. 단원 순서, 공부 방법, 강의 내용은 더하지 않는다.

## 7. 공개 상태와 검색

- 운영 환경(`VERCEL_ENV === 'production'`)에서는 `published`만 연다. `draft` 주소는 **실제 404**를 돌려준다. 그 밖의 환경에서는 `draft`도 보인다. 주소의 쿼리나 쿠키로 상태를 바꿀 수 없다.
- `[slug]`는 `generateStaticParams`와 `dynamicParams = false`를 쓴다. 없는 주소는 404다. 요청할 때 데이터를 읽지 않는 정적 페이지로 만든다.
- 허브가 `draft`인데 다른 페이지가 `published`이면 테스트가 실패한다.
- title은 루트 틀(`%s | 노베이스구조대`)을 그대로 쓴다. 페이지마다 description, canonical(`https://nobase911.com/ssit...`), Open Graph를 둔다. 없는 공유 이미지를 적지 않는다.
- 운영이 아닌 환경과 `draft`는 `noindex`, 운영의 `published`만 `index`다.
- 구조화 데이터: 모든 페이지에 `BreadcrumbList`, 허브를 뺀 페이지에 `Article`. 작성자와 발행자는 `Organization` 노베이스구조대(`https://nobase911.com`), `datePublished`는 `pages.ts`의 `publishedAt`, `dateModified`는 `updated`다. `publishedAt`이 `null`이면 `datePublished`를 넣지 않는다. 초안의 `publishedAt`은 모두 `null`로 두고, 날짜를 지어내지 않는다.
- `CollegeOrUniversity`와 `FAQPage`는 쓰지 않는다. JSON-LD의 `<`는 이스케이프한다.
- `app/sitemap.ts`에는 어느 환경에서나 `published` 주소만 `lastModified: updated`와 함께 더한다. 지금은 하나도 나오지 않아야 한다.

## 8. 테스트

`lib/ssit/`에 둔다.

1. 출처 id와 사실 id가 겹치지 않고, 사실이 가리키는 출처와 페이지가 가리키는 사실이 모두 있다
2. `pending`은 `value`, `basis`가 `null`이고 `sources`가 비어 있다. 나머지는 셋 다 채워져 있다
3. `official`, `law` 출처가 하나도 없는 사실은 `confirmed`나 `past`가 될 수 없다
4. 5장의 사실 33개와 출처 11개가 모두 있다
5. 모든 사실이 `/ssit/facts`에 정확히 한 번 나온다
6. 운영에서 `draft`는 보이지 않고 사이트맵 목록에서도 빠진다. 검토 환경에서는 보이지만 사이트맵 목록에는 없다
7. 허브 상태 규칙(7장)
8. 화면 글자에 낱말 `AI`, 값으로 쓰인 `undefined`·`null`이 없다
9. 다섯 페이지를 서버 렌더링했을 때 h1이 하나이고, 안내 문구가 있고, 구역의 답이 HTML 글자로 들어 있다
10. 표의 출처 링크 `#src-…`가 같은 페이지에 있는 출처를 가리킨다
11. 구조화 데이터가 7장과 같고 canonical이 페이지마다 다르다

## 9. 완료 확인

아래를 실제로 실행하고 결과를 그대로 적는다.

- `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`
- `VERCEL_ENV=production`으로 빌드하고 띄웠을 때 다섯 주소와 없는 주소가 모두 404
- 검토 환경에서 로그아웃 상태로 다섯 주소가 200, `/ssit/없는주소`는 404
- 브라우저 375, 768, 1280px에서 다섯 페이지의 가로 넘침 0. 375px에서 표가 카드로 바뀌고 메뉴가 열린다
- 기기가 다크 모드여도 밝은 화면으로 읽힌다
- JavaScript를 끄고도 본문, 표, 메뉴가 동작한다
- 키보드만으로 본문 건너뛰기, 메뉴, 구역 링크, 출처 링크를 쓸 수 있다
- `/`, `/courses`, `/free`, `/td`의 화면이 달라지지 않았다
- `git diff --name-only`에 3장 밖의 파일이 없다

기존 코드에서 원래 나던 경고나 실패는 바꾸기 전 커밋의 결과와 비교해 구분한다. 실행하지 못한 항목은 통과로 적지 않고 이유를 적는다.

## 10. 보고

```
## 결과 (커밋, 검사별 결과)
## 명세와 다르게 한 것
## 문구나 사실에서 이상한 점
## 확인하지 못한 것
## 화면 (1280px와 375px의 허브, 학사과정, 사실 확인표)
```

화면 이미지는 저장소에 커밋하지 않는다.
