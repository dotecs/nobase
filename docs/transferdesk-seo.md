# 환승안내소 공개 및 H 검증 기록

2026-12-10

## 공개 배포

- B~G PR #4 머지: f9f1ffe.
- 9.2·9.3 PR #6 머지 및 운영 배포: 2da8b5e.
- 성균관대 확정, 모집요강 idx=59560, 확인일 2026-12-10. 접수·시험 값과 합격 발표 확인 중 유지.
- 소식판·운영 원칙 published. 운영 원칙 published/updated 2026-12-10.
- 질문 7장과 용어 사전 draft 유지.
- 실제 운영 HTTP: 허브·소식판·운영 원칙 200, 질문·용어 사전 404. 성균관대 새 링크 확인. 운영 noindex와 robots 전체 금지 유지.
- nobase 홈·강좌·로그인·사이트맵 200. 사이트맵에 transferdesk 없음. 로그인 뒤 학습·실결제는 실행하지 않음.
- 공개 변경 전체 테스트 149파일·1,479개, lint, 운영 설정 빌드 통과. 전용 작업 트리 환경변수 누락으로 첫 빌드는 실패했으며 기존 환경파일을 프로세스에만 로드한 재검증은 통과.

## H (draft PR #7)

- 브랜치 codex/transferdesk-seo. 아직 운영에 머지하지 않음.
- 각 페이지의 독립 title, description, canonical, Open Graph, Twitter 메타.
- 공통 1200×630 공유 PNG 및 재생성 스크립트. 이미지 직접 확인 완료.
- 허브 WebSite/Organization, 질문 Article/BreadcrumbList/FAQPage, 사전 DefinedTermSet/DefinedTerm. 본문 데이터를 그대로 사용하고 JSON-LD의 HTML 종료 문자를 escape.
- published 전용 sitemap. 현재 허브·운영 원칙·소식판 세 주소. 질문은 updated, 운영 원칙은 updated, 소식판은 최신 확인일 사용. 날짜 필드가 없는 허브·용어 사전의 lastmod는 임의로 만들지 않음.
- production 배포의 transferdesk.net에서 미들웨어 noindex·layout robots·robots.txt 세 잠금 해제. localhost 및 vercel.app의 HTTP noindex와 robots 차단 유지, preview 빌드 메타도 noindex.
- nobase 공용 변경은 middleware.ts뿐. 루트 layout·nobase sitemap/robots·DB 변경 없음.
- 기존 CSS 모듈 틀과 Markdown 렌더러 유지. 새 의존성 없음. 선택 항목 llms.txt/feed.xml은 추가하지 않음.

## H 검증

- 전체 테스트 150파일·1,484개 통과. 타입 검사, lint, production 빌드 통과. 기존 nobase lint 및 Edge Runtime 경고는 유지.
- 실제 production 빌드 HTTP Host 검사: 허브·소식판·운영 원칙 200, canonical·공유 메타·index 확인, 허브 JSON-LD 파싱 성공.
- 질문·사전·login·courses·dashboard·api·community·me 404.
- sitemap은 공개 세 주소만. 운영 robots Allow 및 localhost/vercel.app robots Disallow, HTTP noindex 확인.
- nobase /td/notices?x=1 영구 이동과 쿼리 유지, 공유 PNG 200 확인.
- HTTP 검증 스크립트: scripts/verify-transferdesk-seo.mjs. production 빌드를 3111 포트에서 실행 후 node scripts/verify-transferdesk-seo.mjs. Host 전달 보장을 위해 node:http 사용.
- 질문·사전 구조화 데이터의 본문 일치와 preview 메타는 단위 검사로 확인. 이번 H는 화면 레이아웃 변경이 없어 B~G의 모바일/JS 차단 검증을 재실행하지 않음.
- 서치콘솔·서치어드바이저 등록과 확인 태그는 대표 작업으로 남음. H 머지 전까지 운영 검색 차단 유지.
