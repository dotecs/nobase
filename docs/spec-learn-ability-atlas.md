# 성취 능력 도감 — 세분류 전체를 아이콘 타일로 보는 관리자 페이지

- 작성일: 2026-11-15
- 대상: Codex(`dotecs/nobase` 레포, main `55d6385` 이후)
- 브랜치: **`feat/learn-ability-atlas`**. 커밋은 아래 A-1 ~ A-4 순서로 4개, 각 커밋에서 `npx tsc --noEmit`·`npm test`·`npm run build` 통과.
- DB: **변경 없음.** 마이그레이션 파일을 만들지 않는다. `learn_lessons` 읽기만 한다(전체 커리큘럼 화면과 같은 조회).
- QA: 구현이 끝나면 Claude가 이 문서 9절의 체크리스트로 검수한다. main 병합과 배포는 검수 뒤에 Claude가 한다.
- 참조: `lib/learn/lessons/abilities.ts`(표준 능력 조회), `lib/learn/lessons/master.ts`(과목·단원·주제), `app/(admin)/admin/learn/curriculum/`(화면 구조·권한·스타일의 본보기), `docs/transfer-math-achievement-map.md`(현재 능력 목록 전문).

> 배경: 표준 성취 능력 980개가 `content/curricula/abilities.json`에 있다(9과목·61단원·200주제). 지금은 문서로만 볼 수 있다. 이 능력들을 **능력 하나 = 아이콘 타일 하나**로 한 화면에서 훑어볼 수 있게 한다. 아이콘 이미지는 대표가 따로 만들어 넣으므로, 이 작업은 **아이콘이 한 장도 없는 상태에서도 완성된 화면**이어야 하고, 이미지 파일을 넣기만 하면 타일에 나타나야 한다.

---

## 0. 한 장 요약

| 항목 | 결정 |
|---|---|
| 주소 | `/admin/learn/abilities`, 제목 "성취 능력 도감". 코치·관리자 전용(`requireCoach`). 사이드바의 "전체 커리큘럼" 바로 아래에 메뉴 추가. |
| 범위 | 한 번에 **과목 하나**를 보여 준다. 과목은 `?s=<과목 id>`로 고른다(기본 `basic`). |
| 배치 | 단원(중분류) → 주제(소분류) 제목 → 그 주제의 능력 타일 격자. |
| 타일 | 정사각형 아이콘 + 아래에 이름 한두 줄. 아이콘 파일이 없으면 자리 표시 타일. |
| 아이콘 파일 | `public/learn/abilities/<능력 id>.webp`. 있는 파일 목록은 `content/curricula/ability-icons.json`(스크립트가 만든다). |
| 이름 | `abilities.json`의 선택 필드 `label`(짧은 이름). 없으면 `text` 전문을 두 줄로 줄여 보여 준다. |
| 상세 | 타일을 누르면 오른쪽 패널(좁은 화면은 아래에서 올라오는 시트)에 전문·분류 경로·연결된 강의·개념·옛 번호. `?a=<능력 id>`로 바로 열린다. |
| 찾기·보기 전환 | 글자 찾기(전 과목 대상), 보기 전환: 전체 / 강의 있음 / 강의 없음 / 아이콘 없음. |
| 범위 밖 | 학습자용 화면, 아이콘 이미지 제작, `label` 980개 작성(둘 다 대표·Claude 몫), `learn_std_*` 표 읽기, 능력 편집 기능. |

---

## 1. 데이터

### 1-1. 이미 있는 것 (고치지 않는다)
- `content/curricula/abilities.json` — `{ abilities: [{ id, topic, text }] }`. `id`는 `a.<주제 key>.<두 자리 순번>`.
- `content/curricula/ability-links.json` — `legacy`(옛 번호 → 능력), `concepts`(개념 → 능력), `lessons`(강의 → 능력).
- `content/curricula/master.json` — 과목 → 단원 → 주제. 제목이 "단원 종합"인 주제에는 능력이 없다.
- `lib/learn/lessons/abilities.ts` — `ABILITIES`, `abilityById`, `abilitiesOfTopic`, `lessonAbilityIds`, `conceptAbilityIds`, `legacyAbilityIds`, `abilityProblems`.

### 1-2. 추가할 것
- **`label` 필드**: `StandardAbility` 타입에 `label?: string` 추가. `abilityProblems()`에 검사 추가 — `label`이 있으면 1~14자, 앞뒤 공백 없음. 데이터 파일에는 손대지 않는다(나중에 Claude가 채운다). 검사와 화면 확인용으로 테스트 안에서만 가짜 `label`을 쓴다.
- **아이콘 목록** `content/curricula/ability-icons.json` — `{ "note": "...", "icons": ["a.basic.number.01", ...] }`. 처음에는 빈 배열로 커밋한다.
- **스크립트** `scripts/ability-icons.mjs`(`npm run abilities:icons`) — `public/learn/abilities/*.webp`를 읽어 위 목록을 다시 쓴다. 파일 이름이 능력 id가 아닌 것은 목록에 넣지 않고 경고로 출력하며 종료 코드 1. 목록은 `abilities.json` 순서로 정렬.
- **역방향 조회** (`abilities.ts`에 추가):
  - `abilityRefs(id)` → `{ lessons: string[]; concepts: string[]; legacy: { source: string; id: string }[] }`
  - `abilityIconSrc(id)` → 목록에 있으면 `/learn/abilities/<id>.webp`, 없으면 `null`
- **도감용 묶음** `lib/learn/lessons/ability-atlas.ts`:
  ```ts
  export type AtlasAbility = { id: string; order: number; text: string; label: string | null; icon: string | null;
    lessons: { id: string; title: string; kind: string; status: string; published: boolean }[]; concepts: string[]; legacy: string[] };
  export type AtlasTopic = { key: string; title: string; abilities: AtlasAbility[] };
  export type AtlasUnit = { id: string; no: number; title: string; topics: AtlasTopic[] };
  export type AtlasSubject = { id: string; title: string; optional: boolean; units: AtlasUnit[];
    totals: { abilities: number; taught: number; icons: number } };
  export function buildAtlas(states: LessonState[]): { subjects: AtlasSubject[]; totals: { abilities: number; taught: number; icons: number } };
  ```
  - `states`는 `master.ts`의 `lessonStates(rows)` 결과. 강의 제목·상태는 여기서 가져온다. `ability-links.json`에는 있는데 DB에 없는 강의는 `title`을 강의 id로, `status`를 `'missing'`으로 둔다.
  - `taught` = 연결된 강의가 하나라도 있는 능력 수. `published` = 그 강의에 `reviewed`·`live` 판이 있음.
  - 능력이 없는 주제("단원 종합")는 결과에서 뺀다.
  - 개념은 id만 넘긴다(이름 조회는 하지 않는다).

## 2. 화면 구조

```
[ 성취 능력 도감 ]  능력 980 · 강의 있음 95 · 아이콘 0          [ 찾기 입력 ]
[ 수학 기초 133 ][ 기본 함수 147 ][ 대수와 기하 46 ] … (과목 탭, 가로 스크롤)
[ 전체 | 강의 있음 | 강의 없음 | 아이콘 없음 ]

1. 수와 식                                   ← 단원(중분류)
  수 체계  6                                 ← 주제(소분류) + 능력 수
  [타일][타일][타일][타일][타일][타일]
  문자와 식, 분배법칙  9
  [타일] …
2. 등식과 부등식
  …
```

- 서버 컴포넌트 `page.tsx`가 `requireCoach()` → `learn_lessons` 조회 → `buildAtlas()` → 클라이언트 컴포넌트 `AbilityAtlas`에 넘긴다. 오류 처리는 전체 커리큘럼 페이지와 같은 형태(`runtimeError(error, 'admin.abilities')`).
- 파일: `app/(admin)/admin/learn/abilities/page.tsx`, `AbilityAtlas.tsx`, `AbilityTile.tsx`, `AbilityDetail.tsx`, `abilities.module.css`.
- 클라이언트로는 **고른 과목의 데이터만** 넘긴다. 다만 찾기는 전 과목 대상이므로, 찾기용으로 전 과목의 `{ id, subject, label, text }` 목록을 함께 넘긴다.
- `metadata = { title: '성취 능력 도감', robots: { index: false, follow: false } }`.
- 사이드바(`app/(admin)/AdminSidebar.tsx`): "전체 커리큘럼" 다음 줄에 `{ href: '/admin/learn/abilities', label: '성취 능력 도감', icon: … }`. 아이콘은 `react-icons/fa`에서 고른다.

### 2-1. 주소와 상태
- `?s=<과목 id>` — 과목. 없거나 모르는 값이면 `basic`.
- `?a=<능력 id>` — 상세 패널을 연 능력. 그 능력이 다른 과목이면 `s`를 그 과목으로 맞춘다. 모르는 id면 무시.
- `?v=all|taught|untaught|noicon` — 보기 전환. 기본 `all`.
- 탭·보기·타일을 누를 때 `router.replace`로 주소를 갱신한다(뒤로 가기 기록을 쌓지 않는다). 찾기 글자는 주소에 넣지 않는다.

### 2-2. 과목 탭
- 9개 과목, 제목과 능력 수. 선택 과목은 `aria-current="page"`. 선택 과목 `optional`이면 제목 옆에 "선택" 표시.
- 좁은 화면에서는 한 줄 가로 스크롤.

### 2-3. 단원·주제 제목
- 단원: `<h2>` "1. 수와 식" + 오른쪽에 "능력 n · 강의 있음 n".
- 주제: `<h3>` 제목 + 능력 수. 주제 제목은 `position: sticky`로 두지 않는다.
- 보기 전환·찾기로 능력이 하나도 남지 않은 주제와 단원은 숨긴다.

## 3. 타일

### 3-1. 모양
- 격자: `grid-template-columns: repeat(auto-fill, minmax(112px, 1fr))`, 간격 16px. 화면 폭 480px 이하에서는 3열 고정.
- 타일은 `<button type="button">`. 위에 정사각형 아이콘 칸, 아래에 이름.
- **이름**: `label`이 있으면 `label`. 없으면 `text`에서 끝의 " 수 있다."를 떼지 않고 그대로, 두 줄에서 말줄임(`-webkit-line-clamp: 2`). 글자 크기 13px, 가운데 정렬. 수식(`$…$`)은 기존 인라인 수식 렌더러를 쓴다(후보: `components/learn/lesson/LessonText.tsx`). 그대로 쓸 수 없으면 `$`를 지운 글자로 대신하고 그 사실을 PR 설명에 적는다.
- **상태 표시**(아이콘 칸 오른쪽 위 모서리의 작은 점, 지름 10px):
  - 공개된 강의가 있음: 채워진 점
  - 강의는 있으나 초안뿐: 테두리만 있는 점
  - 강의 없음: 점 없음
  - 점에는 `title`과 시각적으로 숨긴 글자("강의 공개됨" / "강의 초안")를 함께 둔다.
- `title` 속성에 `text` 전문, `aria-label`에 "`label` 또는 `text`".
- 선택된 타일(`?a=`)은 `aria-pressed="true"`와 바깥 테두리 강조.

### 3-2. 아이콘이 있을 때
- `<img src={icon} alt="" loading="lazy" decoding="async" width="192" height="192">`. 이미지에 틀(둥근 사각형 테두리)이 이미 그려져 있으므로 **화면에서 테두리·배경·그림자를 덧그리지 않는다.** `object-fit: contain`.
- `next/image`를 쓰지 않는다(파일이 최대 980개라 최적화 호출이 과하다).
- 이미지 로드에 실패하면(`onError`) 3-3의 자리 표시로 바꾼다.

### 3-3. 아이콘이 없을 때 — 자리 표시
- 아이콘과 같은 인상의 틀을 CSS로 그린다: 둥근 모서리(반지름 = 한 변의 18%), 진한 바깥선 3px, 그 안쪽에 흰 띠 3px, 가장 안쪽은 과목 색의 옅은 바탕.
- 가운데에 그 주제 안에서의 순번(`order`)을 크게, 과목 색으로. 그 아래에 작은 글자로 주제 key의 마지막 마디(예: `number`)는 넣지 않는다 — 순번만.
- 과목 색은 CSS 변수 9개로 둔다(`--atlas-basic`, `--atlas-func`, …). 값은 기존 디자인 토큰에서 고르고, 9개가 모자라면 `abilities.module.css` 안에서 hsl로 정의한다. 옅은 바탕은 `color-mix(in srgb, var(--atlas-…) 12%, white)`.
- 어두운 테마에서도 틀과 숫자가 읽혀야 한다(관리자 화면이 어두운 테마를 지원하는 범위에서).

## 4. 상세 패널

- 넓은 화면(≥ 960px): 본문 오른쪽에 폭 360px로 고정되는 패널. 본문 격자는 그만큼 좁아진다. 패널이 닫혀 있으면 자리를 차지하지 않는다.
- 좁은 화면: 아래에서 올라오는 시트(`<dialog>` 또는 그에 준하는 것). 배경을 누르거나 Esc로 닫힌다.
- 내용(위에서 아래로):
  1. 아이콘(160px) 또는 자리 표시
  2. `label`(있을 때, 제목 크기)
  3. `text` 전문(수식 렌더링)
  4. 분류 경로: 과목 › 단원 › 주제
  5. 능력 id(등폭 글꼴) + "복사" 버튼(`navigator.clipboard`, 성공하면 2초간 "복사됨")
  6. **강의**: 연결된 강의 목록. 각 줄에 제목, 종류(개념/문제풀이), 상태 배지(공개/초안/없음). 줄을 누르면 `/learn/lesson/<id>?draft=1`을 새 탭으로. 없으면 "이 능력을 다루는 강의가 아직 없습니다."
  7. **개념**: 연결된 개념 id 목록(글자만). 없으면 항목을 숨긴다.
  8. **옛 번호**: 연결된 옛 능력 번호(예: `root-math 13-1`). 없으면 항목을 숨긴다.
  9. 아이콘 파일 이름: `<id>.webp`(아이콘을 만들 사람이 그대로 쓸 수 있게 등폭 글꼴로, 복사 버튼)
- 패널 맨 위에 닫기 버튼, 그 옆에 "이전 / 다음" 버튼(현재 보기 전환·찾기 결과 안에서의 앞뒤 능력). 키보드 ←/→로도 이동, Esc로 닫기.
- 패널을 열 때 초점을 패널 제목으로 옮기고, 닫으면 원래 타일로 돌려준다.

## 5. 찾기와 보기 전환

- 찾기 입력: `label`·`text`·`id`에 대한 부분 일치(대소문자 무시, 앞뒤 공백 제거). 입력 후 150ms 지연.
- 찾기 글자가 있으면 과목 탭 대신 **전 과목 결과**를 보여 준다: "‘덧셈정리’ 6건" + 과목별로 묶은 타일 격자(과목 제목 › 단원 › 주제 한 줄을 묶음 제목으로). 결과가 200건을 넘으면 앞 200건만 보이고 "더 좁혀서 찾아 주세요."
- 결과가 없으면 "찾는 능력이 없습니다."
- 찾기를 지우면 원래 과목 화면으로 돌아간다.
- 보기 전환은 찾기와 함께 적용된다.
- 머리말 숫자("능력 980 · 강의 있음 95 · 아이콘 0")는 전 과목 합계이고 보기 전환·찾기에 따라 바뀌지 않는다.

## 6. 아이콘 제작 규격 (대표·Claude 몫, Codex는 받아들이는 쪽만 구현)

화면이 전제하는 파일 규격이다. PR에 `public/learn/abilities/README.md`로 이 절을 옮겨 둔다.

- **파일**: `public/learn/abilities/<능력 id>.webp`, 예: `a.trig.add.01.webp`. 정사각형 512×512, 바깥은 투명.
- **컨셉**(예시 이미지 기준):
  - 둥근 사각형 틀: 진한 검은 바깥선, 그 안쪽에 흰 띠, 안쪽은 옅은 대리석 무늬 바탕.
  - 가운데에 그 능력의 동작을 나타내는 단순한 사물·도형 2~4개. 도톰한 외곽선과 단색 계열 음영의 게임 아이콘 풍.
  - 동작의 방향은 노란 화살표와 짧은 반짝임 선으로 표시.
  - **글자·숫자·수식을 그리지 않는다.** 이름은 화면이 아래에 붙인다.
  - 틀은 이미지에 포함한다(화면은 틀을 덧그리지 않는다).
- **색**: 과목마다 주색 하나(자리 표시 타일의 과목 색과 같은 계열). 수학 기초는 예시와 같은 초록.
- **넣는 법**: 파일을 폴더에 넣고 `npm run abilities:icons` → 바뀐 `ability-icons.json`과 함께 커밋.

## 7. 접근성·반응형·성능

- 타일은 Tab으로 이동, Enter/Space로 상세. 격자 안에서 화살표 키 이동은 구현하지 않는다.
- 색만으로 상태를 구분하지 않는다(점의 채움/테두리 + 숨긴 글자).
- 폭 360px 화면에서 가로 스크롤이 생기지 않는다(과목 탭 줄 제외).
- 한 과목의 타일은 최대 147개. 가상 스크롤을 넣지 않는다. 이미지는 `loading="lazy"`.
- 과목 전환 시 전체 새로고침 없이 바뀐다.
- 인쇄 스타일은 다루지 않는다.

## 8. 커밋과 테스트

| 커밋 | 내용 | 테스트 |
|---|---|---|
| A-1 데이터 | `label` 타입·검사, `ability-icons.json`, `scripts/ability-icons.mjs`, `abilityRefs`, `abilityIconSrc`, `ability-atlas.ts` | `abilities.test.ts` 보강: `label` 길이 검사, `abilityRefs('a.basic.func.comp.01')`가 강의 `rm-13`·개념 `c.composite-notation`·옛 번호 `13-1`을 돌려줌. `ability-atlas.test.ts`: 과목 9개, 능력 합계 = `ABILITIES.length`, "단원 종합" 주제 없음, `taught` 합계 = 연결표에서 센 값, DB에 없는 강의는 `status: 'missing'`. |
| A-2 화면 | `page.tsx`, `AbilityAtlas`, `AbilityTile`, 자리 표시, 과목 탭, 보기 전환, 사이드바 메뉴 | `ability-atlas-admin.test.tsx`(`curriculum-admin.test.tsx`와 같은 방식): 기본 과목의 타일 수, 아이콘 있는 타일은 `<img>`, 없는 타일은 자리 표시, 상태 점 세 가지, 보기 전환별 타일 수, 빈 주제 숨김. |
| A-3 상세·찾기 | `AbilityDetail`, `?a=` 직접 열기, 이전/다음, 찾기 | 같은 테스트 파일: `?a=`로 열면 패널에 전문·경로·강의가 보임, 다른 과목의 능력이면 과목이 따라 바뀜, 찾기 결과 건수와 200건 제한, 결과 없음 문구. |
| A-4 문서 | `public/learn/abilities/README.md`(6절), 이 명세의 "구현 메모" 절에 명세와 다르게 한 점을 적음 | — |

- 기존 테스트는 고치지 않는다. 고쳐야 하면 사유를 커밋 메시지에 적는다.
- 새 의존성을 추가하지 않는다.
- 운영 DB에 쓰지 않는다. 화면 확인용 가짜 아이콘은 커밋하지 않는다(테스트는 `ability-icons.json`을 모킹하거나 `buildAtlas`에 아이콘 목록을 인자로 넘길 수 있게 한다).

## 9. QA 체크리스트 (Claude가 검수할 항목)

구현 후 Claude가 로컬 개발 서버에서 직접 확인한다. Codex는 PR 설명에 각 항목의 자체 확인 결과를 적는다.

**데이터**
1. 머리말 합계가 능력 980, 강의 있음 95이다(데이터가 바뀌지 않았다면).
2. 과목 탭 9개의 능력 수 합이 980이고 순서가 `master.json`과 같다.
3. "단원 종합" 주제가 화면에 없다.
4. `content/curricula/abilities.json`·`ability-links.json`·`master.json`이 바뀌지 않았다.

**타일**
5. 아이콘이 없을 때 모든 타일이 자리 표시로 나오고, 깨진 이미지 표시가 없다. 네트워크 탭에 404가 없다.
6. 임시로 webp 한 장을 넣고 `npm run abilities:icons`를 돌리면 그 타일만 이미지로 바뀐다. 틀이 이중으로 보이지 않는다.
7. 능력 id가 아닌 이름의 파일을 넣으면 스크립트가 경고하고 종료 코드 1을 낸다.
8. 수식이 든 능력(예: `a.basic.func.comp.01`)의 이름이 수식으로 보인다.
9. 상태 점: `rm-01`에 연결된 능력은 채워진 점, 초안뿐인 강의(예: `rm-21`)에만 연결된 능력은 테두리 점, 나머지는 점 없음.

**상세·주소**
10. `/admin/learn/abilities?a=a.quad.ineq.04`로 들어가면 기본 함수 과목이 열리고 패널에 그 능력이 보인다.
11. 패널의 강의 링크가 `?draft=1` 미리보기로 새 탭에서 열린다.
12. 이전/다음과 ←/→가 보기 전환·찾기 결과의 순서를 따른다. Esc로 닫히고 초점이 타일로 돌아온다.
13. 탭·보기·타일을 눌러도 브라우저 뒤로 가기 한 번으로 도감을 벗어난다.

**찾기·보기**
14. "덧셈정리"로 찾으면 여러 과목의 결과가 과목별로 묶여 나온다. 지우면 원래 과목으로 돌아온다.
15. "강의 있음" 보기에서 타일 수의 과목별 합이 78이다.
16. 결과가 없는 주제·단원 제목이 남지 않는다.

**권한·반응형·품질**
17. 비로그인, 일반 학습자 계정으로는 열리지 않는다(전체 커리큘럼 화면과 같은 동작).
18. 폭 375px에서 3열, 가로 스크롤 없음, 상세가 아래 시트로 열린다.
19. `npx tsc --noEmit`, `npm test`, `npm run build`, `npm run lint` 통과. 콘솔 오류·경고 없음.
20. 학습자 화면(`/learn`, `/free`)에 변화가 없다.

## 10. 구현 메모 (2026-11-15)

- 명세와 다르게 구현한 점과 그 이유:
  - 전 과목 검색을 위한 읽기 전용 서버 액션 findAtlasAbilities를 추가했다. 선택 과목의 상세 데이터와 최소 검색 목록만 처음 전달한다는 조건을 지키기 위해, 검색 시 권한을 재확인하고 검색·보기 조건에 맞는 최대 200개의 상세만 반환한다. 검색어는 URL에 넣지 않는다. DB 쓰기·캐시 무효화는 없다.
  - 기존 abilities.test.ts를 수정하는 대신 새 테스트 파일에서 label·역방향 조회·도감 집계·아이콘 목록 검사를 추가했다. 기존 테스트 변경 금지 조건을 따른다.
  - 아이콘을 새로 만들지 않는 조건 때문에 QA 6의 실제 webp 배치→manifest 갱신→화면 표시 전체 과정은 미확인이다. 파일 목록 모킹, 기존 이미지의 브라우저 응답 대체, 로딩 실패 시 자리 표시 복구는 확인했다. 빈 폴더에서 실제 스크립트도 실행했고 목록은 빈 배열이다.
  - 로그인된 관리자·학습자 세션이 없어 QA 17의 실계정 검증은 미완료다. 기존 관리자 레이아웃의 로그인·역할 리다이렉트와 페이지/검색 액션의 requireCoach 호출, 권한 실패 시 DB 미조회는 코드·모의 테스트로 확인했다.
- 수식 렌더러: components/learn/lesson/LessonText.tsx의 authored 모드. 타일·상세에 동일 적용. 달러 문자를 지우는 폴백은 사용하지 않았다.
- 과목 색 9개(abilities.module.css): basic=hsl(148 48% 32%), func=hsl(210 65% 42%), alggeo=hsl(268 46% 48%), diff=hsl(20 72% 40%), integ=hsl(185 65% 30%), linalg=hsl(235 48% 49%), multi=hsl(310 43% 40%), engmath=hsl(37 70% 33%), prob=hsl(350 53% 44%).
- 개발 서버·화면용 임시 소스는 종료·삭제했다. 백업 원본, 검사 로그, 캡처는 .local-backup/2026-11-15/ 아래에 보존하며 커밋하지 않는다.
- 운영 확인은 learn_lessons의 id,version,title,kind,status SELECT만 수행했다. rm-01은 reviewed 판(최신 v12), rm-21은 draft v1이었다.
- 검증: tsc·전체 테스트·build 통과. 최종 테스트 128파일 / 1,246개. npm run lint는 종료 코드 0이며 기존 파일 경고 21건, 새 파일 경고·오류 없음. 로컬 검수 브라우저 콘솔 오류·경고 및 404 요청 0건.

### 9절 QA 자체 확인

| 번호 | 결과 | 근거 / 제한 |
|---|---|---|
| 1 | 확인함 | 전체 능력 933, 강의 있음 78. 데이터 집계 및 화면 테스트. |
| 2 | 확인함 | 9과목의 순서가 MASTER와 같고 합계 933. |
| 3 | 확인함 | 능력 없는 주제 제외, 단원 종합 미표시. |
| 4 | 확인함 | abilities.json·ability-links.json·master.json 변경 없음. |
| 5 | 확인함 | 기본 화면 img 0개, 전부 자리 표시, 브라우저 404 0건. |
| 6 | 확인 못 함 | 실제 아이콘 파일 생성 금지 조건. 모의 manifest·기존 이미지 응답·프레임 없음·실패 대체는 확인. |
| 7 | 확인함 | 모의 파일 시스템에서 잘못된 이름 경고, 목록 제외, 반환 종료 코드 1 검사. CLI가 이를 process.exitCode에 반영. |
| 8 | 확인함 | a.basic.func.comp.01 타일·상세의 KaTeX 렌더 및 모바일 실화면. |
| 9 | 확인함 | 운영 SELECT로 rm-01 공개·rm-21 초안 확인, 공개/초안/없음 점 렌더 테스트. |
| 10 | 확인함 | a.quad.ineq.04 직접 열기 → 기본 함수 및 상세, s=func 주소 보정 실화면. |
| 11 | 확인함 | draft=1, target=_blank, rel=noopener noreferrer. |
| 12 | 확인함 | 보기 결과 순서의 이전/다음·화살표, Esc 닫기, 원래 타일 초점 복귀 실화면. |
| 13 | 확인함 | 탭·보기·타일 이동 뒤 history.length 불변, router.replace 사용. |
| 14 | 확인함 | 덧셈정리의 기본 함수·확률과 통계 결과 및 지운 뒤 원래 과목 복귀. |
| 15 | 확인함 | 강의 있음 보기의 전 과목 합 78. |
| 16 | 확인함 | 보기에서 빈 주제·단원 제외, 검색 결과 없음과 200건 제한 확인. |
| 17 | 확인 못 함 | 실제 인증 세션 없음. 기존 레이아웃과 requireCoach 거부 테스트 확인. |
| 18 | 확인함 | 375px 3열, 하단 modal 시트·배경 닫기. 360px 가로 넘침 없음. |
| 19 | 확인함 | 네 검사 통과. 기존 lint 경고 21건은 남음. 검수 브라우저 콘솔 오류·경고 0건. |
| 20 | 확인함 | /learn·/free 학습자 화면 파일 변경 없음. |

## 11. 검수 후 수정 (Claude, 2026-11-15)

Claude가 9절 체크리스트로 검수해 통과시킨 뒤, 검수에서 찾은 결함을 고쳤다.

- 능력 선택을 화면 안에서 처리한다. 타일을 누르거나 이전·다음으로 넘길 때 서버를 다녀오지 않고 주소만 `history.replaceState`로 바꾼다. 과목·보기 전환만 서버에서 새 데이터를 받는다. (전에는 누를 때마다 DB를 다시 읽어, 화살표 키를 빠르게 누르면 한 번이 무시됐다.)
- 상세를 닫으면 마지막으로 보던 능력의 타일로 초점이 돌아간다. 찾기 결과에서 다른 과목으로 넘어간 뒤에도 같다.
- 고른 타일이 화면 밖이면 보이는 곳으로 옮긴다(주소로 바로 연 경우 포함).
- 찾는 글자를 바꾸면 열려 있던 상세를 닫는다.
- 수식이 든 능력은 타일의 `title`을 두지 않고, `aria-label`에서 `$`를 뺀다.
- 키 입력 처리에서 대상이 요소가 아닐 때의 예외를 막았다.
- 미확인: 9절 17번(실제 관리자 계정 로그인, 일반 계정 차단). 비로그인이 로그인 화면으로 가는 것까지만 확인했다.
