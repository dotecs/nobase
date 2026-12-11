# 교수 강의 커버 v1과 어드민 강의실 미리보기

> 2026-12-01, Claude. 브랜치 `feat/learn-professor-backgrounds`.

## 원본 → 배포 파일

- 원본: 대표가 고른 8장(`outputs/professor-backgrounds/v1/`). 폴더의 다른 버전은 쓰지 않았고, 원본은 수정·복사하지 않았다.
- 변환: `node scripts/convert-professor-covers.mjs <폴더>`(고른 8장은 스크립트의 SELECTED에 적혀 있다).
  - 1672×941 원본을 1664×936(16:9)으로 맞추는 가운데 최소 크롭을 했다(좌우 4px, 위아래 2~3px).
  - 확대·보정은 하지 않았다.
- 품질은 300KB 안에서 가장 높은 값을 골랐다(85~92). 크롭한 원본 대비 PSNR은 최저 37.0dB다.
  - 격자·유리·붓 질감을 위해 76 밑으로는 내리지 않도록 막아 두었고, 그 아래로 내려간 파일은 없다.
- 기계용 대응표(원본 sha256·크롭·품질·용량): `docs/review/learn-professor-covers-v1.json`.

| 교수 | 과목 | 원본 | URL | 품질 | KB |
|---|---|---|---|---|---|
| maren | basic | 01-maren-basic-cover-v7.png | /learn/professors/maren/cover-v1.webp | q88 | 268.8 |
| rio | func | 02-rio-func-cover-v3.png | /learn/professors/rio/cover-v1.webp | q88 | 290.4 |
| ordin | alggeo | 03-ordin-alggeo-cover-v1.png | /learn/professors/ordin/cover-v1.webp | q88 | 289.8 |
| serin | diff | 04-serin-diff-cover-v1.png | /learn/professors/serin/cover-v1.webp | q90 | 258.7 |
| isol | integ | 05-isol-integ-cover-v1.png | /learn/professors/isol/cover-v1.webp | q85 | 298.4 |
| teo | linalg | 06-teo-linalg-cover-v7.png | /learn/professors/teo/cover-v2.webp | q79 | 268.6 |
| nadia | multi | 07-nadia-multi-cover-v2.png | /learn/professors/nadia/cover-v1.webp | q90 | 284.0 |
| kael | engmath | 08-kael-engmath-cover-v1.png | /learn/professors/kael/cover-v1.webp | q85 | 245.5 |

## 어디에 보이나

- 학습자 화면(무료 강의 목록, 스튜디오, 학습 홈)에는 강의·과목 커버를 놓을 자리가 없다.
  - 기존 썸네일(`courses.thumbnail_url`, CourseCard·ProgramCard)은 코칭 과정용이고 과목과 연결되어 있지 않다.
  - 그래서 이번에는 대표 지시대로 **어드민 교수진 화면**에만 붙였다.
- 어드민 `/admin/learn/professors` 교수 상세에 "강의 커버" 칸을 두었다.
  - 16:9 비율 자리를 먼저 잡아 레이아웃이 밀리지 않는다. 그림은 object-fit: cover로 가운데를 맞춘다.
  - 과목명과 교수 이름은 HTML 글자로 그림 위에 얹는다. 그림은 장식이라 alt를 비웠다.
- 같은 칸에 "강의실 미리보기"(라이트·다크로 열기)를 두었다.
  - `/admin/learn/professors/preview?p=<id>&theme=light|dark`를 연다(코치·관리자만).
  - 데모 강의(`studioDemo`)를 그 교수의 강의 배경으로 연다. 학습 기록과 테마 저장은 하지 않는다.
  - 배경은 등록부(`background`)에 값이 있으면 그것을, 없으면 저장소 파일을 쓴다. 화면 위 표시에 어느 쪽인지와 미등록 여부를 적는다.
  - 어드민 레이아웃의 사이트 머리글(z-index 200) 위로 스튜디오를 300으로 올린다. 이 조정은 미리보기 화면에만 적용된다.

## 저장 구조

- DB 필드·마이그레이션은 만들지 않았다.
- 파일 이름 규칙은 `lib/learn/professors/assets.ts` 한 곳에 둔다(`professorCover`, `shippedBackground`). 파일이 실제로 있는지는 `assets.test.tsx`가 검사한다.
- 학습자 화면에 커버를 쓰게 되면 `learn_professors.cover jsonb`(069 portrait와 같은 모양) 열을 더하는 안을 먼저 보고한다.
  - 그때 우선순위는 개별 강의 커버 → 과목 교수 커버 → 기본 이미지다.
  - 지금은 개별 강의 커버라는 개념 자체가 없다.

## 확인

- 대표 로그인 세션(Chrome, localhost:3111 dev)으로 확인했다.
  - 데스크톱 1920폭 어드민: 테오 커버와 글자.
  - 미리보기 라이트·다크: teo/bg-landscape-light·dark 로드.
  - 390px 폭(같은 창 안 iframe): 커버 244px 폭, 가로 넘침 없음. 미리보기는 bg-portrait-light를 쓰고 표시가 단추를 가리지 않는다.
- 어드민 화면은 사이트 다크 테마로만 봤다. 커버 글자는 그림 위 고정 흰 글자라 사이트 테마와 무관하다.
- 실기기 회전은 확인하지 못했다.
- 캡처: `outputs/professor-backgrounds/v1/applied-qa/1x-*.jpg`.

## 테오 커버 교체 — 2026-12-09

대표가 채택한 v7을 기존 크롭·WebP 압축 규칙으로 변환했다. 테오만 cover-v2.webp로 연결해 캐시를 갱신하고 기존 cover-v1.webp는 보존했다. 다른 교수 이미지와 강의 배경은 변경하지 않았다.
