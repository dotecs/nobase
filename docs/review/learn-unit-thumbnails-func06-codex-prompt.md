# 단원 썸네일 — 기본 함수 06(로그함수) 다시 만들기 (Codex용)

> 2026-12-15 작성. 앞선 의뢰서 `learn-unit-thumbnails-codex-prompt.md`의 규칙(2~5절, 8절 틀, 10~12절)을 그대로 따른다. 여기에는 달라지는 것만 적는다.

## 왜 다시 만드나

`func-06-thumb-v2.png`가 `func-04-thumb-v2.png`(무리함수)와 거의 같은 그림이다. 둘 다 "오르다가 완만해지는 아치 길"이라 썸네일에서 구별되지 않는다. 그림이 틀린 것이 아니라 의뢰서의 소재가 겹쳤다. 로그함수의 소재를 바꾼다.

## 범위

- `func-06` 한 단원만. 다른 단원과 기존 파일은 건드리지 않는다.
- 새 파일은 `func-06-thumb-v3.png`부터 번호를 잇는다. v1, v2는 지우지 않는다.
- 재시도는 두 번까지(최대 v5).
- 참조 그림은 전과 같이 `02-rio-func-cover-v3.png` 한 장.

## 새 소재

로그함수는 지수함수를 대각선으로 뒤집은 것이다. 이 관계를 그린다.

- 위에서 비스듬히 내려다본 네모난 정원(`func-03-thumb-v3.png`와 같은 시점).
- 정원을 한쪽 모서리에서 맞은편 모서리까지 **곧은 산울타리 한 줄**이 대각선으로 가로지른다.
- 울타리 양쪽에 코발트 돌길이 하나씩 있다.
  - 한쪽 길: 낮고 평평하게 가다가 갑자기 가파르게 휘어 오른다.
  - 다른 쪽 길: 앞의 길을 울타리에 대고 접은 모양이다. 가파르게 시작해 점점 평평해진다.
- 두 길은 울타리를 사이에 두고 **서로 거울상**이며, 울타리와 만나지 않는다.

## 확인할 것

- 울타리가 한 줄이고 완전히 곧으며 대각선이다.
- 길이 정확히 둘이고, 울타리를 접는 선으로 삼았을 때 서로 포개진다.
- 두 길 모두 울타리에 닿지 않고 서로도 만나지 않는다.
- `func-03`(직각으로 만나는 울타리 두 줄)과 `func-04`(아치 길 하나)와 윤곽이 뚜렷이 다르다.

## 프롬프트에 넣을 장면 설명

8절 틀의 `{HERO_EN}` 자리에 아래를 넣는다.

```
A square formal garden terrace seen from a high three-quarter angle. ONE perfectly straight clipped hedge with pale hydrangeas runs diagonally across the lawn from one corner to the opposite corner. On each side of this hedge lies ONE cobalt-blue glazed stone path with brass edging. The first path runs low and nearly flat, then bends sharply and climbs steeply. The second path is the exact mirror image of the first, reflected across the diagonal hedge: it starts steep and gradually flattens out. The two paths are symmetric about the hedge, never touch the hedge and never touch each other. Exactly two paths and exactly one hedge; no other paths, no crossing hedge
```

조건이 한 번에 나오지 않으면 틀 끝에 아래를 덧붙여 다시 요청한다.

```
ESSENTIAL: the hedge is a single straight diagonal line. If the garden were folded along that hedge, the two blue paths would lie exactly on top of each other. Keep clear lawn between each path and the hedge.
```

## 끝나면

- `generation-log.csv`에 요청마다 한 줄을 더한다.
- `manifest.json`의 `func-06` 항목을 새 후보로 바꾼다.
- `checks/`에 320×180 사본을 만들고, `checks/func-sheet.jpg`를 스크립트로 다시 만든다.
- `report.md`의 기본 함수 표에서 `func-06` 줄을 고치고, 확인할 것 네 가지의 결과와 확인하지 못한 것을 적는다.
