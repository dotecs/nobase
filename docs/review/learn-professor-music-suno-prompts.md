# 교수별 배경음악 — Suno 프롬프트

> 2026-12-09. 교수마다 2곡: ① 강의 커버와 함께 나오는 인트로, ② 강의 중에 까는 은은한 BGM.
> 악기 선택은 각 교수 카드의 말투·색·소품에서 골랐다. 스타일 글의 원본은 `lib/learn/professors/music-prompts.ts`이고 어드민 교수진 화면에 나온다. 글을 고치면 두 곳을 같이 고친다. Suno 화면의 칸 이름과 글자 수 제한은 버전마다 달라 여기서 확인하지 못했다. 스타일 글은 짧은 쪽 제한(200자)에 맞춰 썼다. Suno가 게임 이름이 든 글을 받아 주는지도 확인하지 못했다(2절에 대처법).

## 1. Suno에 넣는 방법

- **Custom 모드**로 만든다. **Instrumental**을 켠다.
- **Style of Music** 칸: 아래 표의 스타일 글을 붙여 넣는다.
- **Lyrics 칸**: 아래 "구조 글"을 붙여 넣는다(가사는 없고 곡 구조만 알려 주는 태그다).
- **제목**: `nobase-<교수 id>-intro`, `nobase-<교수 id>-bgm`
- 한 번에 2곡씩 나온다. 3절 기준으로 고르고, 맞는 것이 없으면 같은 글로 다시 만든다.

### 구조 글

인트로용:

```text
[Instrumental]
[Short Intro]
[Main Theme]
[Final Chord]
[End]
```

강의 BGM용:

```text
[Instrumental]
[Soft Intro]
[Theme A]
[Theme A Variation]
[Theme A]
[Fade Out]
[End]
```

## 2. 여덟 교수가 한 벌로 들리게 하는 공통 규칙

- 모두 **작은 실내악 편성의 어쿠스틱 악기**다. 전자음, 드럼, 보컬, 합창은 쓰지 않는다.
- **감성은 메이플스토리 게임 배경음악이다.** 모든 스타일 글 맨 앞에 `MapleStory game BGM feel, nostalgic cozy MMORPG`를 넣었다. 인트로는 마을 테마(town theme), 강의 BGM은 사냥터·필드 테마(field theme)의 느낌이다. 따뜻하고 아기자기하며 조금 아련한, 단순하고 맑은 선율이 기준이다.
- 가져오는 것은 감성뿐이다. 그 게임의 실제 곡 선율을 따라 한 것처럼 들리는 결과는 버린다.
- Suno가 게임 이름 때문에 생성을 거절하면 `MapleStory game BGM feel, `만 지우고 다시 만든다. 뒤의 `nostalgic cozy MMORPG town/field theme`이 같은 감성을 말로 풀어 둔 것이다.
- 웅장한 영화 음악은 피한다.
- 교수마다 **주 악기 2개**만 다르게 해서 구별한다.
- 인트로: 곡의 **처음 8~12초**만 잘라 쓴다. 그래서 첫 음부터 주제가 나오고 12초 안에 한 번 마무리되는 곡을 고른다.
- 강의 BGM: 말소리 밑에 깔린다. 귀에 남는 선율, 큰 음량 변화, 높은 음의 반짝임이 없어야 한다. 2분 이상, 처음과 끝이 이어 붙여도 어색하지 않은 곡을 고른다.

## 3. 고를 때 확인할 것

| | 인트로 | 강의 BGM |
|---|---|---|
| 길이 | 앞 8~12초에서 자를 수 있다 | 2분 이상 |
| 시작 | 첫 1초 안에 소리가 난다 | 조용히 시작한다 |
| 선율 | 한 번 들으면 기억되는 짧은 동기 | 따라 부를 선율이 없다 |
| 음량 | 끝이 또렷한 화음으로 닫힌다 | 처음부터 끝까지 거의 일정하다 |
| 금지 | 보컬, 드럼, 전자음 | 보컬, 드럼, 전자음, 갑작스러운 강세 |
| 말소리와 | 해당 없음 | 대본을 읽는 목소리와 같이 틀어도 말이 또렷하다 |

강의 BGM은 실제 강의 음성과 겹쳐 들어 본 뒤 정한다. 재생 음량은 말소리보다 훨씬 작게(대략 -24dB 안팎) 잡는 것을 권한다.

## 4. 교수별 스타일 글

### 마렌 토브 — 기초 수학 (`maren`)
포근한 저음, 서두르지 않음, 황토색.

- 인트로: `MapleStory game BGM feel, nostalgic cozy MMORPG town theme, warm felt piano and solo cello, gentle, 66 bpm, simple memorable motif, clear ending chord, acoustic, instrumental`
- 강의 BGM: `MapleStory game BGM feel, nostalgic cozy MMORPG field theme, very soft felt piano, low sustained cello, 60 bpm, sparse, no melody hook, no drums, quiet even dynamics, instrumental`

### 리오 벨렌 — 함수 (`rio`)
밝은 중음, 발견의 온도, 파랑.

- 인트로: `MapleStory game BGM feel, nostalgic cozy MMORPG town theme, celesta, pizzicato strings, light flute, curious and bright, 96 bpm, short rising motif, clear ending chord, instrumental`
- 강의 BGM: `MapleStory game BGM feel, nostalgic cozy MMORPG field theme, soft celesta, gentle pizzicato strings, 72 bpm, sparse, airy, no melody hook, no drums, quiet even dynamics, instrumental`

### 오르딘 베크 — 대수·기하 (`ordin`)
단단한 저음, 근거를 밝힘, 회청색.

- 인트로: `MapleStory game BGM feel, nostalgic cozy MMORPG town theme, harpsichord and solo cello, measured baroque, dignified, 80 bpm, clear stepwise motif, firm ending cadence, instrumental`
- 강의 BGM: `MapleStory game BGM feel, nostalgic cozy MMORPG field theme, quiet harpsichord arpeggios, low cello drone, 66 bpm, sparse, no melody hook, no drums, quiet even dynamics, instrumental`

### 세린 아르크 — 미분법 (`serin`)
또렷한 중고음, 한 문장 판정, 보라.

- 인트로: `MapleStory game BGM feel, nostalgic cozy MMORPG town theme, solo violin and clear piano, crisp and elegant, 88 bpm, short pointed motif, clean ending chord, acoustic, instrumental`
- 강의 BGM: `MapleStory game BGM feel, nostalgic cozy MMORPG field theme, soft piano, distant muted violin long notes, 64 bpm, sparse, no melody hook, no drums, quiet even dynamics, instrumental`

### 이솔 네브 — 적분법 (`isol`)
부드러운 중저음, 부분을 이어 전체로, 청록.

- 인트로: `MapleStory game BGM feel, nostalgic cozy MMORPG town theme, harp and warm string quartet, flowing, gathering, 72 bpm, rising layered motif, soft full ending chord, instrumental`
- 강의 BGM: `MapleStory game BGM feel, nostalgic cozy MMORPG field theme, slow harp arpeggios, soft sustained strings, 60 bpm, serene, no melody hook, no drums, smooth even dynamics, instrumental`

### 테오 바스 — 선형대수학 (`teo`)
담백한 중음, 고른 리듬, 주황과 남색.

- 인트로: `MapleStory game BGM feel, nostalgic cozy MMORPG town theme, marimba and vibraphone, minimalist interlocking pattern, 100 bpm, two mirrored phrases, tidy ending note, instrumental`
- 강의 BGM: `MapleStory game BGM feel, nostalgic cozy MMORPG field theme, soft marimba and vibraphone, minimalist repeating pattern, 70 bpm, no melody hook, no drums, quiet even dynamics, instrumental`

### 나디아 로엔 — 다변수 미적분 (`nadia`)
힘 있는 중음, 단계별 안내, 녹색.

- 인트로: `MapleStory game BGM feel, nostalgic cozy MMORPG town theme, french horn and string ensemble, steady, confident, 84 bpm, broad stepwise motif, strong warm ending chord, instrumental`
- 강의 BGM: `MapleStory game BGM feel, nostalgic cozy MMORPG field theme, soft sustained strings, distant mellow french horn, 62 bpm, grounded, no melody hook, no drums, quiet even dynamics, instrumental`

### 카엘 모로 — 공학수학 (`kael`)
질감 있는 중저음, 옆자리에서 함께, 호두색.

- 인트로: `MapleStory game BGM feel, nostalgic cozy MMORPG town theme, fingerpicked acoustic guitar, clarinet, upright bass, relaxed, 86 bpm, short swaying motif, gentle ending chord, instrumental`
- 강의 BGM: `MapleStory game BGM feel, nostalgic cozy MMORPG field theme, soft fingerpicked nylon guitar, low clarinet long notes, 64 bpm, sparse, no melody hook, no drums, quiet even dynamics, instrumental`

## 5. 만든 뒤

- 파일 이름: `<교수 id>-intro-v1.mp3`, `<교수 id>-bgm-v1.mp3`. 고른 곡의 Suno 곡 주소와 다시 만든 횟수를 같이 적어 둔다.
- 상업 이용 권리는 Suno 요금제에 따라 다르다. 강의에 쓰기 전에 지금 요금제의 조건을 확인한다.
- 지금 등록부의 음악 칸(`learn_professors.music`)은 `main` 한 곡만 담는다. 인트로와 강의 BGM을 따로 넣으려면 칸의 모양을 바꿔야 하고, 강의 화면에는 아직 음악을 트는 기능이 없다. 둘 다 곡을 고른 뒤 따로 진행한다.
