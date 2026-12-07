# 환승안내소 A: 주소별 규칙

원본 의뢰서: `C:\microSaas\nobase\docs\marketing\content\transferdesk-dev-brief.md`와 같은 폴더의 PRD 10절. 원본은 다른 세션의 미추적 파일이므로 이 PR에 복사하지 않는다.

## 배포 범위

- `transferdesk.net`의 정보 경로를 `/td` 내부 경로로 rewrite한다. 목록은 `lib/transferdesk/routing.ts` 한 곳에서 관리한다. `/notices`도 정보 경로에 포함한다.
- 이 덩어리에서는 `/`의 빈 허브만 구현한다. 아직 없는 글·사전·소식·운영 원칙은 실제 404를 반환한다. 미공개 글에 빈 200 페이지를 만들지 않는다.
- 정보 경로는 GET/HEAD만 허용하고 세션 갱신을 호출하지 않는다. 경로 판정과 인증 처리를 분리해 이후 커뮤니티만 별도로 인증을 켤 수 있게 한다. 지금 `/community`, `/login`, `/me`는 404다.
- `_next/static`과 `/transferdesk/` 아래의 지정된 정적 파일만 통과한다. 기존 nobase 이미지·API·이미지 최적화 경로를 새 도메인에 노출하지 않는다. 이후 전용 아이콘·공유 그림은 `/transferdesk/`에 둔다.
- `nobase911.com`과 `www.nobase911.com`의 `/td/*`는 정규 도메인으로 308 이동한다. 쿼리는 보존한다. localhost, 루프백 IP, `*.vercel.app`에서는 `/td`로 열 수 있다.
- `www.transferdesk.net`도 308로 정규화한다. Vercel 도메인 연결은 대표가 한다.

## 기존 사이트 보존

기존 nobase 파일 중 `middleware.ts`만 바꿨다. 루트 layout·페이지·Supabase 세션 함수·기존 sitemap/robots는 바꾸지 않았다. 기존 미들웨어 matcher의 제외 동작은 host 분기 뒤에 그대로 적용한다. matcher 자체는 모든 경로를 검사해야 `/api/example.png` 같은 요청도 새 도메인에서 차단할 수 있다.

최상위 layout을 유지하고 `/td`에 하위 layout을 두는 안을 선택했다. 현재는 이름·설명·아이콘 상속을 차단하는 최소 메타와 빈 허브만 있다. 공통 화면·CSS 모듈·파비콘은 B~G에서 구현한다. 공통 Providers와 KaTeX 스타일이 실리는 것은 의뢰서가 허용한 1차 절충이다. 마크다운 도구나 새 의존성은 추가하지 않았다.

## 검색 노출 전 임시 정책

H 전에도 기존 nobase의 sitemap과 robots가 새 도메인에 보이면 안 되므로 `/td/sitemap.xml`과 `/td/robots.txt`를 분리했다. 지금 sitemap은 빈 urlset이고 robots는 전체 수집 금지다. 허브와 정보 경로에는 noindex를 건다. H에서 published 페이지 목록·정규 주소·구조화 데이터와 운영 도메인 수집 허용 정책을 완성한다. 미리보기 noindex는 유지한다.

## 검증 (2026-12-08)

- `npx tsc --noEmit`: 통과.
- `npm test`: 129개 파일, 1,305개 테스트 통과. 새 주소별 테스트 57개 포함.
- `npm run lint`: 통과. 기존 Hook 의존성·img 관련 경고는 남아 있다.
- `npm run build`: 통과. 기존 Supabase Edge Runtime 및 lint 경고는 남아 있다.
- 빌드 서버를 로컬에서 실행해 Host 헤더를 바꿔 검사했다. 환승안내소 허브 200, 금지 경로와 미구현 정보 페이지 404, 로컬·Vercel 미리보기 `/td` 200/noindex, nobase 내부 경로와 www 정규화 308, 쿼리 보존을 확인했다.
- nobase 홈·강좌·로그인·robots·sitemap 200, 비로그인 결제 완료·학습 307 확인. 응답에 환승안내소 주소가 섞이지 않았다. 새 도메인의 허브에는 nobase 제목·아이콘이 없고 sitemap에 nobase 주소가 없다.
- 인증 호출 생략은 updateSession 모의 함수의 호출 0회로 확인했다. 실제 계정 로그인·실결제·인증된 학습 흐름과 운영 도메인 검증은 하지 않았다.
- 본문·일정·구조화 데이터·전체 화면/375px/스크립트 비활성 검수는 B~G·H 범위이며 아직 하지 않았다. 본문과 일정을 옮기거나 수정하지 않았다.

## 배포 순서

1. 이 PR을 검토·머지해 주소별 규칙만 배포한다.
2. 운영 nobase의 홈·강좌·로그인·결제·학습이 그대로인지 확인한다.
3. 대표가 transferdesk.net을 Vercel 프로젝트에 연결한다. 개발 세션은 연결하지 않는다.
4. 별도 PR로 B~G, 그 뒤 H를 진행한다. 서치콘솔·서치어드바이저 등록과 확인 태그는 대표가 준비한다.

이 PR 생성 시점에는 운영 머지·배포·도메인 연결을 실행하지 않았다.
