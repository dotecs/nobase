# 교수 강의 배경 v1 적용 기록 (스펙 6-1·7-C)

> 2026-12-01, Claude. 브랜치 `feat/learn-professor-backgrounds`.

## 원본 → 배포 파일

- 원본: `outputs/professor-backgrounds/v1/lecture-backgrounds-32-manifest.json`의 `files` 32개만 썼다. 폴더의 다른 시안은 쓰지 않았다. 원본 PNG는 수정하거나 복사하지 않았다.
- 변환: `node scripts/convert-professor-backgrounds.mjs <manifest>`.
  - 정비율(가로 1664×936, 세로 936×1664)로 가운데 기준 최소 크롭을 했다. 가로는 좌우 4px·위아래 2~3px, 세로는 좌우 2~2.5px·위아래 4px다.
  - 확대·색 보정은 하지 않았다. WebP 품질은 90이다.
- 원본 대비 화질(크롭한 원본 대비 PSNR)은 최저 44.1dB다.
  - 붓 질감 손실이나 밴딩은 숫자상 보이지 않는다. 사람 눈 확인은 대표가 한다.
- 원본 sha256·크롭 좌표·품질·용량 등 기계용 대응표: `docs/review/learn-professor-backgrounds-v1.json`.
- 배포 파일 이름은 `bg-<landscape|portrait>-<light|dark>-v1.webp`이다. v1은 배포판 번호이고, 원본 시안 번호(마렌 v4·v5)와는 다르다.

| 교수 | background 키 | 원본 | URL | KB |
|---|---|---|---|---|
| maren | light | 01-maren-basic-bg-landscape-light-v4.png | /learn/professors/maren/bg-landscape-light-v1.webp | 57.1 |
| maren | dark | 01-maren-basic-bg-landscape-dark-v4.png | /learn/professors/maren/bg-landscape-dark-v1.webp | 60.8 |
| maren | portrait_light | 01-maren-basic-bg-portrait-light-v5.png | /learn/professors/maren/bg-portrait-light-v1.webp | 56.6 |
| maren | portrait_dark | 01-maren-basic-bg-portrait-dark-v5.png | /learn/professors/maren/bg-portrait-dark-v1.webp | 46.6 |
| rio | light | 02-rio-func-bg-landscape-light-v1.png | /learn/professors/rio/bg-landscape-light-v1.webp | 58.8 |
| rio | dark | 02-rio-func-bg-landscape-dark-v1.png | /learn/professors/rio/bg-landscape-dark-v1.webp | 40.5 |
| rio | portrait_light | 02-rio-func-bg-portrait-light-v1.png | /learn/professors/rio/bg-portrait-light-v1.webp | 51.9 |
| rio | portrait_dark | 02-rio-func-bg-portrait-dark-v1.png | /learn/professors/rio/bg-portrait-dark-v1.webp | 40.0 |
| ordin | light | 03-ordin-alggeo-bg-landscape-light-v1.png | /learn/professors/ordin/bg-landscape-light-v1.webp | 69.1 |
| ordin | dark | 03-ordin-alggeo-bg-landscape-dark-v1.png | /learn/professors/ordin/bg-landscape-dark-v1.webp | 49.1 |
| ordin | portrait_light | 03-ordin-alggeo-bg-portrait-light-v1.png | /learn/professors/ordin/bg-portrait-light-v1.webp | 49.6 |
| ordin | portrait_dark | 03-ordin-alggeo-bg-portrait-dark-v1.png | /learn/professors/ordin/bg-portrait-dark-v1.webp | 38.5 |
| serin | light | 04-serin-diff-bg-landscape-light-v1.png | /learn/professors/serin/bg-landscape-light-v1.webp | 46.5 |
| serin | dark | 04-serin-diff-bg-landscape-dark-v1.png | /learn/professors/serin/bg-landscape-dark-v1.webp | 34.0 |
| serin | portrait_light | 04-serin-diff-bg-portrait-light-v1.png | /learn/professors/serin/bg-portrait-light-v1.webp | 48.5 |
| serin | portrait_dark | 04-serin-diff-bg-portrait-dark-v1.png | /learn/professors/serin/bg-portrait-dark-v1.webp | 34.2 |
| isol | light | 05-isol-integ-bg-landscape-light-v1.png | /learn/professors/isol/bg-landscape-light-v1.webp | 73.7 |
| isol | dark | 05-isol-integ-bg-landscape-dark-v1.png | /learn/professors/isol/bg-landscape-dark-v1.webp | 64.0 |
| isol | portrait_light | 05-isol-integ-bg-portrait-light-v1.png | /learn/professors/isol/bg-portrait-light-v1.webp | 47.3 |
| isol | portrait_dark | 05-isol-integ-bg-portrait-dark-v1.png | /learn/professors/isol/bg-portrait-dark-v1.webp | 37.4 |
| teo | light | 06-teo-linalg-bg-landscape-light-v1.png | /learn/professors/teo/bg-landscape-light-v1.webp | 38.6 |
| teo | dark | 06-teo-linalg-bg-landscape-dark-v1.png | /learn/professors/teo/bg-landscape-dark-v1.webp | 37.8 |
| teo | portrait_light | 06-teo-linalg-bg-portrait-light-v1.png | /learn/professors/teo/bg-portrait-light-v1.webp | 34.8 |
| teo | portrait_dark | 06-teo-linalg-bg-portrait-dark-v1.png | /learn/professors/teo/bg-portrait-dark-v1.webp | 31.6 |
| nadia | light | 07-nadia-multi-bg-landscape-light-v1.png | /learn/professors/nadia/bg-landscape-light-v1.webp | 45.1 |
| nadia | dark | 07-nadia-multi-bg-landscape-dark-v1.png | /learn/professors/nadia/bg-landscape-dark-v1.webp | 36.4 |
| nadia | portrait_light | 07-nadia-multi-bg-portrait-light-v1.png | /learn/professors/nadia/bg-portrait-light-v1.webp | 31.5 |
| nadia | portrait_dark | 07-nadia-multi-bg-portrait-dark-v1.png | /learn/professors/nadia/bg-portrait-dark-v1.webp | 28.4 |
| kael | light | 08-kael-engmath-bg-landscape-light-v1.png | /learn/professors/kael/bg-landscape-light-v1.webp | 65.9 |
| kael | dark | 08-kael-engmath-bg-landscape-dark-v1.png | /learn/professors/kael/bg-landscape-dark-v1.webp | 56.9 |
| kael | portrait_light | 08-kael-engmath-bg-portrait-light-v1.png | /learn/professors/kael/bg-portrait-light-v1.webp | 55.0 |
| kael | portrait_dark | 08-kael-engmath-bg-portrait-dark-v1.png | /learn/professors/kael/bg-portrait-dark-v1.webp | 37.3 |

## 층 위치

- `StudioShell`의 `<main data-studio>` 첫 자식으로 `StudioBackdrop`(`position:absolute; inset:0; z-index:-1; pointer-events:none`)를 둔다.
  - `.studio`가 `position:fixed; z-index:100`이라 쌓임 맥락을 만든다. 그래서 이 층은 `.studio` 자체 바탕(격자)보다 위, 나머지 모든 요소보다 아래에 놓인다.
- 사이드바·자막·재생 막대의 불투명한 면은 그대로다. 무대(`.stageColumn`)는 원래 투명이라 그 뒤로 그림이 보인다. 무대 바탕은 바꾸지 않았다.
- 테마는 스튜디오 테마(`data-theme`)를 따른다. 방향은 `<picture><source media="(orientation: portrait)">`로 화면 방향을 따르고, 회전하면 브라우저가 그 한 장으로 바꿔 부른다.
- `frame=16x9`는 1600×900 고정 가로라서 가로 이미지만 쓴다.
- 그림은 다 불러온 뒤에만 보인다(200ms 페이드). 실패하면 층을 빼고 기존 격자 바탕으로 돌아간다.
- 교수 조회: `lessonBackground(lessonId)` → `professorForLesson`(소단원 키 → 과목 → registered=true 교수)을 쓴다. 표를 읽지 못하면 배경 없음으로 간다.

## DB

- `docs/review/learn-professor-backgrounds-v1.sql`: 미적용. 변경 전 값은 `docs/review/learn-professor-backgrounds-v1-before.json`에 있다(8행 모두 null).
- 순서: 배포 → 운영 URL 32개 200·image/webp 확인 → SQL 실행.
- 반영 범위: registered=true는 마렌뿐이다. 지금 강의가 있는 과목도 basic(20편)·func(11편)뿐이다. 그래서 SQL을 실행해도 화면에는 수학 기초 20편에만 나온다. 리오(func)는 등록되지 않아 func 11편에는 나오지 않는다.

## 화면 확인 (로컬 dev, 비로그인 무료 강의 rm-01)

- DB가 아직 null이라 확인 중에만 `lessonBackground`를 임시로 고쳐 교수 배경을 넣었다. 이 수정은 지웠다.
- 1672×941 라이트·다크, 390×844 라이트·다크, 844×390(세로→가로 회전 시 portrait-dark → landscape-dark로 바뀜)에서 확인했다.
- 테마 전환, 마렌·테오 선택, 404 폴백(층 제거, 격자 바탕), `frame=16x9&chrome=0`(source 없음, 가로 한 장)을 확인했다.
- 재생 버튼·스크럽은 정상 동작했다. 화면 다섯 지점의 elementFromPoint 어디에서도 배경 층이 잡히지 않았다.
- 정적 URL 32개는 모두 200 `image/webp`이고, 용량이 파일과 같다.
- 확인하지 못한 것:
  - 로그인·코칭 과정 학습자 화면
  - 운영 배포 URL
  - iOS·Android 실기기 회전
  - 그림이 산만한지에 대한 사람 판단(대표 몫)
- 844×390 가로 모바일에서 수직선 눈금과 자막이 안 보인다. 배경이 없는 폴백 화면에서도 똑같으므로 이번 변경과 무관한 기존 동작이다.
