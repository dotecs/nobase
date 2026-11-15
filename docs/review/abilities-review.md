# 성취 능력 전수 검토

기준: main 01ec1e7 · 검토일: 2026-11-15 · 능력 **933/933개**, 연결 참조 **151/151개** 대조 완료.

기존 부분 결과 360개에 남은 573개를 추가하고, 강의 31개·개념 75개·legacy 45개 및 과목 간 중복·누락을 최종 대조했다. 결과 파일 두 개만 작성했다. 원본·DB 변경, 커밋·푸시는 하지 않았다.

## 판정 기준과 근거

수학적 정확성·범위·크기·관찰 가능성·배치·중복을 능력별로, 누락을 주제별로 검토했다. ok는 수정할 실질적 문제를 찾지 못했다는 판정이며 모든 대학의 출제 범위·빈도나 실제 학습자의 숙달도를 보증하지 않는다. 일반적인 정의역·정리 가정을 능력 문장마다 반복하지 않았다는 이유만으로 오류로 세지 않았다. 다만 문장이 잘못된 명제를 단정하거나 판정 적용 범위를 잘못 잡는 경우는 지적했다.

1차 근거는 C:/microSaas/pdf-to-data/data/SCHEMA.md, out/curriculum.json, 9권의 out/<book>/chNN.json이다. 각 주제의 매핑된 개념 본문과 문제 발문·보기·풀이를 읽었고, 단원 종합 문제도 누락 검토에 포함했다. 교재 자체의 오기·잘못된 해설은 능력 문장과 분리하여 판단했다. 외부 웹 자료는 사용하지 않았다.

source의 diff-03-s3-c1 같은 ID는 out/diff/ch03.json 안의 개념·문제를 가리킨다. root, camp, t100, t100c도 같은 규칙이다. 쉼표·범위 표기는 같은 접두어의 복수 항목을 뜻한다. 직접 근거가 없는 능력은 JSON의 source 및 아래 별도 목록에 표시했다.

연결 검토는 강의의 장면·무대 예제·설명·퀴즈, 개념의 본문·확인 문제, legacy의 name/action을 대조했다. 직접 가르치는 구성 기술은 인정했으나 단순 선수 지식·용어 정의를 그보다 넓은 계산 능력의 학습 완료 근거로 보지는 않았다. 누락 연결도 모든 풀이 보조 계산을 열거하지 않고 독립적으로 설명·평가하는 수행 위주로 제안했다.

## 과목별 집계

|과목|전체 판정|ok|fix|split|merge|move|remove|
|---|---:|---:|---:|---:|---:|---:|---:|
|수학 기초|133|130|0|1|2|0|0|
|기본 함수|147|147|0|0|0|0|0|
|대수와 기하|46|41|0|0|2|3|0|
|미분법|99|99|0|0|0|0|0|
|적분법|118|118|0|0|0|0|0|
|선형대수학|139|136|3|0|0|0|0|
|다변수미적분|108|105|2|1|0|0|0|
|공학수학|109|107|1|0|0|1|0|
|확률과 통계|34|34|0|0|0|0|0|
|**합계**|933|917|6|2|4|4|0|

심각도: high 6건, medium 10건, low 0건. 누락 제안 39건. 연결 문제 31건(wrong 10, missing 21).

## 교재 대조 범위

아래 수치는 주제별 매핑 참조 수다. 같은 개념·문제가 여러 주제에 등장하면 중복 계수하며, 모든 문항을 독립 재풀이했다는 뜻은 아니다.

|과목|주제(종합 포함)|개념 참조|문제 참조|검토|
|---|---:|---:|---:|---|
|수학 기초|22|74|54|본문·발문·풀이 대조 완료|
|기본 함수|32|107|490|본문·발문·풀이 대조 완료|
|대수와 기하|11|23|89|본문·발문·풀이 대조 완료|
|미분법|22|72|389|본문·발문·풀이 대조 완료|
|적분법|37|72|454|본문·발문·풀이 대조 완료|
|선형대수학|37|112|460|본문·발문·풀이 대조 완료|
|다변수미적분|38|87|342|본문·발문·풀이 대조 완료|
|공학수학|35|73|229|본문·발문·풀이 대조 완료|
|확률과 통계|5|16|45|본문·발문·풀이 대조 완료|

총 239개 주제를 대조했다. 능력이 없는 단원 종합은 의도된 구성으로 인정했으며 누락 능력으로 세지 않았다. basic.eq.imag만 concepts/problems가 모두 비어 있어 5개 능력은 일반 수학 지식으로 판정했다. 다른 주제의 복소수 자료는 보조 근거로 확인했다.

## high 전체 목록

### a.linalg-06.s1.04 — fix

- 원문: 론스키안으로 함수들이 일차독립인지 판단할 수 있다.
- 기준: 1 / 확신: high
- 이유: 일반 미분 가능한 함수에서는 론스키안이 항등적으로 0이어도 일차종속이 아닐 수 있다. 근거 교재에도 양방향으로 오해하게 하는 서술이 있어, 판정 불가능한 경우를 명시해야 한다.
- 제안: 론스키안이 한 점에서 0이 아님을 이용해 함수들의 일차독립을 확인하고, 항등적으로 0인 경우에는 추가 조건을 확인할 수 있다.
- 근거: linalg-06-s1-c4; linalg-06-app-s1-03; linalg-06-app-s1-04; 반례: 실수 전체의 x², x|x|는 W≡0이나 일차독립

### a.linalg-07.s3.04 — fix

- 원문: 대칭행렬의 고윳값이 실수이고 고유벡터가 직교함을 이용할 수 있다.
- 기준: 1 / 확신: high
- 이유: 실수 대칭행렬에서도 같은 고윳값에 대응하는 임의의 고유벡터는 직교하지 않는다. 단위행렬의 (1,0), (1,1)이 반례다.
- 제안: 실수 대칭행렬의 고윳값이 실수이고 서로 다른 고윳값에 대응하는 고유벡터가 직교함을 이용할 수 있다.
- 근거: linalg-07-s4-c1; linalg-07-app-s4-01; linalg-07-app-s4-02

### a.linalg-08.s3.05 — fix

- 원문: 주어진 행렬이 회전인지 반사인지 행렬식으로 구별할 수 있다.
- 기준: 1 / 확신: high
- 이유: 임의의 행렬은 행렬식만으로 회전·반사 여부를 판정할 수 없다. diag(2,1/2)는 행렬식이 1이지만 회전이 아니며, 3차원에서는 행렬식 -1인 회전반사도 있다.
- 제안: 평면의 직교변환을 나타내는 2×2 실수 행렬이 회전인지 반사인지 행렬식으로 구별할 수 있다.
- 근거: linalg-08-s3-c1; linalg-08-s3-c2; linalg-08-s3-c3

### a.engmath-02.s2.02 — fix

- 원문: 벡터장의 유속(플럭스)을 면적분으로 구할 수 있다.
- 기준: 1 / 확신: high
- 이유: 면적분으로 구하는 flux는 유량이며 유속(속도)과 다른 양이다. 유체 속도장을 적분하면 부피/시간 단위의 유량이 된다.
- 제안: 벡터장의 유량(플럭스)을 면적분으로 구할 수 있다.
- 근거: engmath-02-s2-c1; engmath-02-app-s2-01

### a.engmath-02.s3.01 — fix

- 원문: 발산정리로 닫힌 곡면 위의 유속을 삼중적분으로 바꾸어 계산할 수 있다.
- 기준: 1 / 확신: high
- 이유: 발산정리가 연결하는 양은 닫힌 곡면을 통과하는 총유량이며 유속 자체가 아니다.
- 제안: 발산정리로 닫힌 곡면을 통과하는 유량을 삼중적분으로 바꾸어 계산할 수 있다.
- 근거: engmath-02-s3-c1; engmath-02-app-s3-03

### a.engmath-07.s2.02 — fix

- 원문: 고윳값으로 평형점의 종류(마디점, 안장점, 나선점, 중심)를 판별할 수 있다.
- 기준: 1 / 확신: high
- 이유: 같은 주제에 비선형계 선형화가 포함되어 있어 고윳값만으로 중심까지 판정한다는 문장의 적용 범위가 불분명하다. 야코비안 고윳값이 순허수인 비선형계는 중심 대신 나선점일 수 있다.
- 제안: 2차원 상수계수 선형계의 고윳값으로 평형점의 종류(마디점, 안장점, 나선점, 중심)를 판별할 수 있다.
- 근거: engmath-07-s2-c1; engmath-07-s2-c2; engmath-07-test-09; 반례 x'=-y+x(x²+y²), y'=x+y(x²+y²)

## medium 전체 목록

### a.basic.poly.factor.03 — merge

- 원문: 공통인수로 묶어 인수분해할 수 있다.
- 기준: 6 / 확신: high
- 이유: a.basic.expr.09의 공통인 수·문자 묶기와 같은 공통인수 추출이며 같은 과목 안에서 대상이나 평가 난도를 구분하지 않았다.
- 제안: a.basic.expr.09와 성취 판정을 통합한다. 기존 id는 삭제·재번호 없이 호환 별칭으로 유지하고 두 학습 주제에서 재사용한다.
- 근거: root-03-c2; root-09-c2; content/lessons/rm-03.json; content/lessons/rm-09.json

### a.basic.func.frame.01 — split

- 원문: 새 함수를 정의, 관계식, 그래프, 평행이동, 방정식과 부등식의 순서로 정리할 수 있다.
- 기준: 3, 4 / 확신: high
- 이유: 함수의 정의·관계식·그래프·이동·방정식·부등식이라는 서로 다른 수행을 한 성취로 묶었다. 교재에서도 학습 순서를 안내하는 틀이며, 한두 문항의 성공으로 전체 능력을 판정할 수 없다.
- 제안: 이 문장은 학습 안내로 두고, 성취 판정은 각 함수 주제의 정의·그래프·이동·방정식·부등식 능력으로 분리한다. 기존 능력과 중복되는 새 id는 만들지 않는다.
- 근거: root-19-c2

### a.basic.func.frame.02 — merge

- 원문: 기본형 그래프에서 평행이동한 그래프를 유도할 수 있다.
- 기준: 6 / 확신: high
- 이유: 기본형 그래프의 평행이동은 a.basic.func.move.02와 같은 조작이며 별도 난도나 성취 조건이 제시되어 있지 않다.
- 제안: a.basic.func.move.02
- 근거: root-17-c1; root-19-c2

### a.complex.basic.03 — merge

- 원문: 복소수의 편각을 구할 수 있다.
- 기준: 6 / 확신: high
- 이유: 복소수 편각 구하기와 사분면을 판단해 편각을 정하기는 같은 평가 수행이며 범위 차이가 명시되지 않았다.
- 제안: a.complex.to_polar.01
- 근거: camp-20-n2; camp-20-drill-01~13

### a.complex.basic.05 — merge

- 원문: 오일러 공식으로 복소수를 지수 형태로 나타낼 수 있다.
- 기준: 6 / 확신: high
- 이유: 오일러 공식으로 지수형으로 나타내기는 이 교재가 극형식으로 정의한 re^(iθ)로 변환하는 수행과 같다.
- 제안: a.complex.to_polar.02
- 근거: camp-20-n2; camp-20-drill-10~13

### a.complex.to_rect.02 — move

- 원문: 극형식으로 복소수의 곱셈과 나눗셈을 할 수 있다.
- 기준: 5 / 확신: high
- 이유: 극형식에서의 곱셈·나눗셈은 직교형식으로 바꾸는 변환과 다른 수행이다. 현재 주제명으로 찾으면 이 연산을 놓치기 쉽다.
- 제안: complex.basic
- 근거: camp-18-drill-02,03; camp-20-drill-13

### a.complex.to_rect.03 — move

- 원문: 드무아브르 정리로 복소수의 거듭제곱을 구할 수 있다.
- 기준: 5 / 확신: high
- 이유: 드무아브르를 이용한 거듭제곱은 좌표형식 변환 자체와 별개의 연산이다.
- 제안: complex.basic
- 근거: camp-18-drill-17; camp-20-drill-13

### a.complex.to_rect.04 — move

- 원문: 복소수의 $n$제곱근을 구할 수 있다.
- 기준: 5 / 확신: high
- 이유: n제곱근은 여러 해를 구하는 복소수 연산이며 극형식을 직교형식으로 바꾸기라는 주제 범위에 들어맞지 않는다.
- 제안: complex.basic
- 근거: 교재 직접 근거 없음(제공된 9권의 매핑 본문·문제 대조 및 전권 관련 용어 검색에서 미확인): 복소수의 n제곱근 일반해. 수학적 타당성은 일반 수학 지식으로 판정했으며 범위 밖이라는 뜻은 아니다.

### a.multi-03.s1.01 — split

- 원문: 벡터함수의 극한, 도함수, 적분을 구할 수 있다.
- 기준: 3 / 확신: high
- 이유: 극한·미분·적분은 서로 다른 성취여서 한 종류 계산의 성공만으로 전체 숙달을 판정하기 어렵다.
- 제안: 벡터함수의 극한을 구할 수 있다. / 벡터함수의 도함수를 구할 수 있다. / 벡터함수의 적분을 구할 수 있다.
- 근거: multi-03-s1-c2; multi-03-s1-c3; multi-03-app-s1-01; multi-03-app-s1-04; multi-03-app-s1-06

### a.engmath-08.s1.06 — move

- 원문: 전기 회로 문제를 미분방정식으로 세워 풀 수 있다.
- 기준: 5 / 확신: high
- 이유: 교재의 전기회로 내용은 연립미분방정식 모델링 주제에 대응하며 RLC의 2계 진동 모델까지 포함한다. 지수적 증가·감소 주제에서는 해당 개념·문제와 분리된다.
- 제안: engmath-08.s2
- 근거: engmath-08-s2-c1; engmath-08-app-s2-01; engmath-08-app-s2-02; engmath-08-app-s2-03

## 누락 제안

### 1. basic.ratio

- 제안: 비가 같은 수량을 하나의 공통 비례상수로 나타내어 식의 값을 구할 수 있다.
- 이유: 내항·외항으로 미지수 하나를 푸는 기존 .01과 달리 여러 수량을 k로 매개화한다. t100-01-bank-014, 015, 016에서 직접 사용하며, 특히 가비의 리 증명이 누락되어 있다.
- 확신: high
- 근거: t100-01-bank-014; t100-01-bank-015; t100-01-bank-016

### 2. basic.amgm

- 제안: 두 양수의 산술평균·기하평균·조화평균 사이의 부등식을 증명할 수 있다.
- 이유: 유일하게 연결된 t100-02-bank-020의 핵심은 최댓값·최솟값 계산이 아니라 평균 부등식의 증명이며 조화평균도 포함한다. 현재 네 능력은 이 수행을 포함하지 않는다.
- 확신: high
- 근거: t100-02-bank-020

### 3. basic.func.comp

- 제안: 합성함수와 한 함수가 주어졌을 때 나머지 함수를 구할 수 있다.
- 이유: root-13-ex-01은 f와 f∘h로부터 미지함수 h를 역으로 구한다. 두 함수를 합성하거나 특정 함숫값을 구하는 기존 .02·.08과 수행 방향이 다르다.
- 확신: high
- 근거: root-13-ex-01; content/lessons/rm-13.json#s4

### 4. rational.graph

- 제안: 분수함수의 그래프에서 대칭의 중심과 대칭축을 구할 수 있다.
- 이유: 점근선 판정만으로 대칭축 두 개까지 평가되지는 않는다. t100-03-bank-004.
- 확신: high
- 근거: t100-03-bank-004

### 5. rational.graph

- 제안: 제한된 구간에서 분수함수의 최댓값과 최솟값을 구할 수 있다.
- 이유: 목록에는 그래프·정의역·역함수만 있고 제한 구간의 극값 수행이 없다. t100-03-bank-021.
- 확신: high
- 근거: t100-03-bank-021

### 6. irrational

- 제안: 정의 조건과 제곱 전후의 부호 조건을 확인하여 무리부등식을 풀 수 있다.
- 이유: 무리방정식과 직선 위치 관계는 있지만 부등식 해집합 수행은 빠져 있다. t100-03-bank-022(2)(3); camp-16-drill-07,08.
- 확신: high
- 근거: t100-03-bank-022(2)(3); camp-16-drill-07; camp-16-drill-08

### 7. quad.app

- 제안: 수량 사이의 조건을 이차함수로 모델링하여 최댓값·최솟값 문제를 풀 수 있다.
- 이유: 주어진 함수의 극값과 실제 상황에서 함수식을 세우는 수행은 다르다. camp-34-drill-01~07.
- 확신: high
- 근거: camp-34-drill-01~07

### 8. log.common

- 제안: 상용로그의 정수 부분과 소수 부분을 이용해 원래 수의 근삿값을 구할 수 있다.
- 이유: 목록은 로그값·자릿수 판정에 치우쳐 있고 역으로 수를 복원하는 수행이 없다. camp-30-drill-01~12; t100c-21-c2.
- 확신: high
- 근거: camp-30-drill-01~12; t100c-21-c2

### 9. inv.trig

- 제안: 역시컨트·역코시컨트·역코탄젠트의 주값 범위와 정의역을 구분할 수 있다.
- 이유: 현재 정의역·치역 능력은 asin/acos/atan만 명시한다. 나머지 함수의 계산·그래프에 앞서 분기 관례를 정해야 한다. diff-01-s1-c2,c3; camp-31-drill-03,04.
- 확신: high
- 근거: diff-01-s1-c2; diff-01-s1-c3; camp-31-drill-03; camp-31-drill-04

### 10. diff-01.s2

- 제안: 역쌍곡선함수의 정의역과 치역을 구하고 역함수 정의에 필요한 구간 제한을 설명할 수 있다.
- 이유: 현재 역쌍곡선 능력은 로그 표현 하나뿐이며 cosh의 일대일 구간 제한과 정의역 확인이 빠져 있다. diff-01-s2-c4,c5.
- 확신: high
- 근거: diff-01-s2-c4; diff-01-s2-c5

### 11. circle

- 제안: 근호의 부호 조건을 이용해 원의 일부를 나타내는 그래프를 그릴 수 있다.
- 이유: 중심·반지름을 찾는 수행만으로는 위쪽·아래쪽·왼쪽 반원을 구별하는 수행을 평가하지 못한다. camp-32-drill-03~06,12.
- 확신: high
- 근거: camp-32-drill-03~06; camp-32-drill-12

### 12. integ-04.s1

- 제안: 음의 반지름과 각의 주기성을 이용해 같은 점 또는 같은 극곡선을 나타내는 표현을 판별할 수 있다.
- 이유: 좌표·방정식 변환과는 다른 극좌표의 비유일성 판정이다. integ-04-s1-c2; integ-04-app-s1-05.
- 확신: high
- 근거: integ-04-s1-c2; integ-04-app-s1-05

### 13. lim.def

- 제안: 가우스 함수가 포함된 식을 구간별로 나누어 좌극한과 우극한을 구할 수 있다.
- 이유: 정수 경계의 점프와 구간별 값 처리 기술이 기존 능력에 드러나지 않는다.
- 확신: high
- 근거: diff-02-s1-c4; diff-02-app-s1-05; diff-02-test-04; diff-02-test-07; t100-07-bank-017; t100-07-bank-019

### 14. lim.def

- 제안: 안쪽 함수가 접근하는 방향을 추적하여 합성함수의 극한을 구할 수 있다.
- 이유: 불연속인 바깥 함수에 접근하는 방향 판단은 사칙연산이나 단일 함수 좌우극한과 다르다.
- 확신: high
- 근거: diff-02-s1-c4; diff-02-app-s1-01; diff-02-test-19

### 15. diff-03.s3

- 제안: 원함수의 도함수와 2계 도함수 값으로 역함수의 2계 미분계수를 구할 수 있다.
- 이유: 독립 개념과 반복 문제 유형이나 현재 고계도함수 능력에 명시되지 않았다.
- 확신: high
- 근거: diff-03-s3-c1; diff-03-app-s3-03; diff-03-type-03; diff-03-test-25

### 16. der.tangent

- 제안: 교점에서 두 곡선의 접선 기울기를 이용하여 교각을 구하고 직교 여부를 판정할 수 있다.
- 이유: 접선·법선·접하는 조건과 달리 두 곡선 사이 각과 직교 조건 능력이 없다.
- 확신: high
- 근거: diff-04-s1-c3; diff-04-s1-c4; diff-04-app-s1-03

### 17. int.indef

- 제안: 도함수와 초기조건으로 적분상수를 정하여 원함수를 구할 수 있다.
- 이유: 적분상수의 뜻과 기본 적분 계산 외에 주어진 함숫값으로 상수를 정하는 문제 유형이 없다. 운동·공학수학 초기값 문제와 단계가 다르다.
- 확신: high
- 근거: integ-01-app-s1-03; integ-01-test-02; t100-09-bank-004; t100-09-bank-005; t100-09-bank-020

### 18. integ-02.s4

- 제안: 중점법칙으로 정적분의 근삿값을 구할 수 있다.
- 이유: 교재의 중점법칙이 능력 목록의 사다리꼴·심프슨·오차한계와 별개로 빠졌다.
- 확신: high
- 근거: integ-02-s4-c1; integ-02-app-s4-01; integ-02-test-21

### 19. integ-06.s2

- 제안: 회전축과 만나지 않는 평면곡선의 길이와 곡선의 무게중심을 이용하여 파푸스 정리로 회전면의 넓이를 구할 수 있다.
- 이유: 부피 파푸스 능력만 있고 표면적 파푸스 능력은 없다. 면적 무게중심과 곡선 무게중심의 구별이 필요하다.
- 확신: high
- 근거: integ-06-s2-c2; integ-06-app-s2-07; integ-06-type-04; integ-06-test-21

### 20. multi-07.s2

- 제안: 적분판정법의 나머지항 상계로 급수 근사의 오차와 필요한 항 수를 구할 수 있다.
- 이유: 수렴 판정이나 정적분·급수의 부등식 비교와 별도로 부분합 오차의 적분 상하계·필요 항 수를 교재에서 평가한다.
- 확신: high
- 근거: multi-07-s2-c2; multi-07-app-s2-04

### 21. la.matrix

- 제안: 행렬의 영인수와 소거법칙에 관한 명제의 참·거짓을 반례로 판별할 수 있다.
- 이유: 비가환성 능력만으로 영인수와 소거 불가 판단을 평가할 수 없다.
- 확신: high
- 근거: linalg-01-s1-c3; linalg-01-app-s1-04; linalg-01-type-01; linalg-01-test-15

### 22. linalg-06.s3

- 제안: 행렬의 곱과 합에 관한 계수 부등식을 이용해 계수의 범위를 구할 수 있다.
- 이유: 행 축소로 수치 행렬의 계수를 계산하는 능력과 미지 행렬의 계수 부등식 적용은 다르다.
- 확신: high
- 근거: linalg-03-s1-c4; linalg-03-app-s1-04; linalg-03-test-04; linalg-06-s3-c3

### 23. linalg-04.s3

- 제안: 벡터 삼중곱 항등식을 이용해 중첩된 외적을 내적과 벡터의 일차결합으로 바꿀 수 있다.
- 이유: 외적 성분 계산·스칼라 삼중곱의 부피 능력에는 벡터 삼중곱 변형이 드러나지 않는다.
- 확신: high
- 근거: linalg-04-s3-c4; linalg-04-app-s3-05; linalg-04-test-17; linalg-04-test-18

### 24. linalg-05.s2

- 제안: 평면에 내린 수선의 발을 이용해 주어진 점과 그 평면에 대칭인 점의 좌표를 구할 수 있다.
- 이유: 거리 계산만으로 수선의 발과 평면 대칭점 산출을 확인할 수 없다.
- 확신: high
- 근거: linalg-05-type-03; linalg-05-test-07; linalg-05-test-19

### 25. linalg-08.s3

- 제안: 공간의 회전행렬에서 회전축과 회전각을 구할 수 있다.
- 이유: 주어진 축·각에서 행렬을 만드는 능력과 달리 역으로 복원하는 유형이 빠졌다.
- 확신: high
- 근거: linalg-08-s3-c2; linalg-08-app-s3-06; linalg-08-test-26

### 26. linalg-08.s3

- 제안: 원점을 지나는 평면에 대한 반사변환의 행렬을 구할 수 있다.
- 이유: 현재 반사 능력은 직선에 한정되나 교재는 공간의 평면 반사도 다룬다.
- 확신: high
- 근거: linalg-08-s3-c3; linalg-08-app-s3-07; linalg-08-test-09

### 27. linalg-08.s4

- 제안: 열들이 일차독립인 직사각행렬에 대해 그람 행렬식으로 상의 넓이·부피 변화 비율을 구할 수 있다.
- 이유: det(A)를 이용하는 능력은 정사각행렬에만 적용되며 차원 간 사상 유형이 명시되지 않았다.
- 확신: medium
- 근거: linalg-08-s4-c1; linalg-08-s4-c2; linalg-08-app-s4-06

### 28. linalg-09.s1

- 제안: 평면에 직교사영된 평행사변형의 넓이를 구할 수 있다.
- 이유: 사영벡터 산출과 사영으로 감소한 면적의 계산은 다르다.
- 확신: medium
- 근거: linalg-09-s1-c8; linalg-09-app-s1-08

### 29. multi-01.s2

- 제안: 편도함수의 존재·연속성과 전미분가능성을 구별하고 정의로 한 점에서의 미분가능성을 판정할 수 있다.
- 이유: 편도함수 계산만으로는 전미분가능성 판정·반례 구별을 평가할 수 없다.
- 확신: high
- 근거: multi-01-s2-c3; multi-01-app-s2-03; multi-01-type-02; multi-01-test-13

### 30. multi-01.s3

- 제안: 동차함수의 차수를 판별하고 오일러의 동차함수 정리로 편도함수 관계식을 구할 수 있다.
- 이유: 전미분·연쇄법칙과 별도로 제시된 동차성 미분 항등식이 목록에 없다.
- 확신: high
- 근거: multi-01-s3-c2

### 31. multi-03.s3

- 제안: 평면곡선의 한 점에서 곡률원의 중심과 방정식을 구할 수 있다.
- 이유: 곡률 계산과 접촉평면은 있으나 접촉원의 중심·방정식 계산은 없다.
- 확신: high
- 근거: multi-03-s3-c2; multi-03-app-s3-06; multi-03-test-15; multi-03-test-17; multi-03-test-18

### 32. multi-05.s2

- 제안: 이중적분으로 평면 영역 위 함수의 평균값을 구할 수 있다.
- 이유: 적분값을 영역의 면적으로 나누는 평균값 해석이 별도 능력으로 없다.
- 확신: high
- 근거: multi-05-s2-c3; multi-05-app-s2-08

### 33. multi-09.s2

- 제안: 스칼라장과 벡터장의 곱에 발산·회전의 곱 미분법을 적용할 수 있다.
- 이유: 직접 계산과 영 항등식 외의 추상적 곱 미분 항등식을 교재에서 평가한다.
- 확신: medium
- 근거: multi-09-s2-c4; multi-09-app-s2-02

### 34. engmath-01.s1

- 제안: 선적분으로 밀도가 주어진 곡선의 질량중심을 구할 수 있다.
- 이유: 평면영역·입체와 달리 곡선 위 질량중심은 명시되지 않았다.
- 확신: high
- 근거: engmath-01-s1-c5; engmath-01-app-s1-08

### 35. engmath-02.s1

- 제안: 면적분으로 밀도가 주어진 곡면의 질량중심을 구할 수 있다.
- 이유: 평면영역·입체와 달리 표면 밀도를 적분하는 질량중심 성취가 없다.
- 확신: high
- 근거: engmath-02-s1-c3; engmath-02-app-s1-05

### 36. engmath-02.s3

- 제안: 내부의 특이점을 제외한 영역에 발산정리를 적용하여 닫힌 곡면의 유량을 구할 수 있다.
- 이유: 열린 면을 닫는 능력과 다른 특이점 회피·안쪽 경계 방향 처리가 목록에 없다.
- 확신: high
- 근거: engmath-02-s3-c2; engmath-02-app-s3-05; engmath-02-test-12

### 37. engmath-03.s2

- 제안: 종속변수 자체가 나타나지 않는 2계 미분방정식에서 $u=y'$로 치환하여 1계 방정식으로 낮춰 풀 수 있다.
- 이유: 기존 변수분리·ax+by+c 치환 및 알려진 한 해로 다른 해를 구하는 차수축소와 다른 유형이다.
- 확신: high
- 근거: engmath-03-app-s2-04(3); engmath-03-test-05

### 38. engmath-03.s2

- 제안: 독립변수가 직접 나타나지 않는 2계 미분방정식에서 $y'=u(y)$, $y''=u\,du/dy$로 치환하여 풀 수 있다.
- 이유: 비선형 2계식을 종속변수에 관한 1계식으로 낮추는 독립적인 풀이 유형이 목록에 없다.
- 확신: high
- 근거: engmath-03-app-s2-06; engmath-03-type-02

### 39. engmath-03.s6

- 제안: 자율형 미분방정식의 위상선과 초기값을 이용해 해의 증가·감소 및 장기 거동을 판별할 수 있다.
- 이유: 평형해의 존재·안정성만으로 비평형 초기값의 해곡선과 극한 판단을 따로 확인할 수 없다.
- 확신: high
- 근거: engmath-03-s6-c2; engmath-03-type-06; engmath-03-test-16

## 연결 문제

|종류|참조|능력|문제|이유·근거|
|---|---|---|---|---|
|lesson|rm-02|a.basic.expr.02|missing|s1에서 곱셈 기호를 생략한 문자식을 읽는 규칙을 직접 설명한다. 근거: content/lessons/rm-02.json.|
|lesson|rm-03|a.basic.expr.08|missing|s2 및 확인 문제에서 괄호 앞 음수의 분배와 부호 변경을 직접 가르친다. 근거: content/lessons/rm-03.json.|
|lesson|rm-05|a.basic.equality.05|missing|s5에서 구한 해를 원래 방정식에 대입하여 검산하는 절차를 설명한다. 근거: content/lessons/rm-05.json.|
|lesson|rm-06|a.basic.ineq.04|missing|s5에서 부등식의 해 x≤−7을 수직선의 끝점·영역으로 표현한다. 근거: content/lessons/rm-06.json.|
|lesson|rm-07|a.basic.exp.06|wrong|s1-4는 지수를 자연수로 제한하고 s3-5는 0·음수 지수를 뒤에 배운다고 명시한다. 0·음수 지수의 값 계산은 이 강의에서 가르치지 않는다. 근거: content/lessons/rm-07.json.|
|lesson|rm-07|a.basic.exp.05|missing|s5에서 2³×7³=14³처럼 같은 지수의 곱을 거꾸로 묶는 법칙을 독립적으로 설명한다. 근거: content/lessons/rm-07.json.|
|lesson|rm-09|a.basic.poly.factor.03|missing|s2에서 2x²−6x=2x(x−3)처럼 공통인수로 묶는 인수분해를 직접 가르친다. 근거: content/lessons/rm-09.json.|
|lesson|rm-10|a.basic.eq.solve.03|missing|s3 전체가 3x²+4x−1=0을 완전제곱식으로 고쳐 푸는 5단계 설명이다. 근거: content/lessons/rm-10.json.|
|lesson|rm-11|a.basic.eq.disc.02|missing|s6에서 일차항 계수가 짝수일 때의 근의 공식을 유도한다. 근거: content/lessons/rm-11.json.|
|lesson|rm-11|a.basic.eq.disc.04|missing|s7 확인 문제에서 매개변수에 따라 실근이 없을 조건을 구한다. 근거: content/lessons/rm-11.json.|
|lesson|rm-11|a.quad.disc.01|missing|s1·s4에서 판별식의 부호와 포물선의 x축 교점 수를 직접 연결한다. 근거: content/lessons/rm-11.json.|
|lesson|rm-11|a.basic.func.eq.01|missing|s1에서 이차방정식의 실근을 그래프와 x축의 교점의 x좌표로 해석한다. 근거: content/lessons/rm-11.json.|
|lesson|rm-11-w1|a.quad.disc.03|missing|p3에서 포물선이 x축과 만나지 않도록 하는 매개변수 범위를 구한다. 근거: content/lessons/rm-11-w1.json.|
|lesson|rm-14|a.basic.func.comp.08|missing|s4에서 (f⁻¹∘g)(k)=k를 변형해 푸는 역함수·합성함수 혼합 문제를 다룬다. 근거: content/lessons/rm-14.json.|
|lesson|rm-15|a.basic.func.graph.02|wrong|s1~s7은 좌표평면·점·그래프의 관계 및 대입이며 함숫값 표를 만들고 그래프를 그리는 절차는 없다. 이 수행은 rm-22-1 s2~s3에서 실제로 가르친다. 근거: content/lessons/rm-15.json.|
|lesson|rm-17|a.basic.func.move.01|missing|s3에서 (1,1)→(3,2)를 비롯하여 평행이동 시 점의 좌표가 (x+p,y+q)로 바뀌는 계산을 직접 설명한다. 근거: content/lessons/rm-17.json.|
|lesson|rm-22-1|a.basic.func.graph.02|missing|s2에서 함숫값 표를 직접 채우고 s3에서 각 값을 점으로 옮겨 포물선을 그린다. 근거: content/lessons/rm-22-1.json.|
|lesson|rm-22-1|a.quad.graph.06|missing|s5~s6에서 기본형 포물선의 평행이동 식 y=a(x−p)²+q를 유도한다. 근거: content/lessons/rm-22-1.json.|
|lesson|rm-22-w4|a.quad.graph.04|missing|p1-2~p1-9에서 일반형을 완전제곱식으로 고치는 과정이 독립된 풀이 단계로 상세히 설명된다. 근거: content/lessons/rm-22-w4.json.|
|concept|c.quadratic-eq|a.basic.eq.solve.01|wrong|정의와 계수 식별만 있으며 인수분해하거나 방정식을 푸는 내용은 없다. content/concepts/root-math.json#c.quadratic-eq.|
|concept|c.real-square|a.basic.number.06|wrong|모든 실수의 제곱의 비음수성을 설명한다. 음수의 임의의 거듭제곱에서 홀짝에 따라 부호를 판정하는 수행은 다루지 않는다. content/concepts/root-math.json#c.real-square.|
|concept|c.factoring|a.basic.poly.factor.01|wrong|전개·인수분해의 의미와 인수 명칭을 설명하며 예시는 x²+5x+6=(x+2)(x+3)이다. 연결된 완전제곱식·합차의 곱 전개 공식을 가르치지 않는다. content/concepts/root-math.json#c.factoring.|
|concept|c.function-graph|a.basic.func.graph.02|wrong|함수 그래프의 정의만 있고 함숫값 표를 만들거나 이를 이용해 그래프를 그리는 내용은 없다. content/concepts/root-math.json#c.function-graph.|
|concept|c.parabola-basic|a.quad.graph.02|wrong|원점 통과·y축 대칭만 설명하고 a의 부호·크기에 따른 방향·폭은 다루지 않는다. 그 내용은 별도 c.parabola-a에 있다.|
|concept|c.linear-function|a.linear.04|wrong|일차함수의 식을 구별하는 정의·확인 문제뿐이며 기울기·절편으로 그래프를 그리는 수행은 없다. content/concepts/root-math.json#c.linear-function.|
|concept|c.cross-mult|a.basic.poly.factor.05|missing|확인 문제 x²−5x+6의 인수분해는 이차항 계수 1인 이차식 능력에 직접 해당하지만 비단위 계수 능력만 연결되어 있다.|
|concept|c.sqrt-props|a.basic.eq.solve.02|missing|본문 X²=k와 확인 문제 (x+1)²=5의 해 구하기를 직접 다루지만 근 개수 판정만 연결되어 있다.|
|concept|c.vertex-form|a.quad.graph.06|missing|y=ax²를 (p,q)만큼 평행이동하면 y=a(x−p)²+q임을 직접 설명한다. 꼭짓점 읽기 외에 평행이동 식 능력 연결이 빠져 있다.|
|concept|c.exp-sub|a.basic.exp.06|wrong|본문은 자연수 지수의 나눗셈을 m>n, m=n, m<n으로 나눠 약분하며 0·음수 지수의 정의나 그 값 계산을 가르치지 않는다. 확인 문제의 a^(-3)는 정답으로 지정되지도 않았다. content/concepts/root-math.json#c.exp-sub.|
|concept|c.exp-dist|a.basic.exp.05|missing|본문이 지수가 같은 거듭제곱을 거꾸로 묶는 규칙을 명시하고 확인 문제도 14³=2³×7³이다. 분배 능력 외에 역방향 묶기 능력 연결이 빠졌다. content/concepts/root-math.json#c.exp-dist.|
|legacy|root-math/07-2|a.basic.exp.06|wrong|옛 action은 a^m÷a^n을 m,n의 크기에 따라 계산하는 수행이다. 이는 basic.exp.02와 직접 대응하지만 0·음수 지수 자체의 값 계산까지 확장하는 의미는 명시되어 있지 않다(대응 확신 medium). 근거: content/learn/packs/root-math/abilities.yaml#07-2.|

## 연결 151개 참조의 검토 기록

아래 “추가 문제 없음”은 해당 참조의 기존 연결 및 누락을 실제 내용과 대조했으나 추가 지적이 없다는 뜻이다. 관련 개념을 설명하는 것과 그 능력 전체를 평가·완료한 것은 별개다.

|종류|참조|기존 연결 수|대조 결과|
|---|---|---:|---|
|lesson|rm-01|4|추가 문제 없음|
|lesson|rm-02|3|missing a.basic.expr.02|
|lesson|rm-03|3|missing a.basic.expr.08|
|lesson|rm-04|5|추가 문제 없음|
|lesson|rm-05|3|missing a.basic.equality.05|
|lesson|rm-06|3|missing a.basic.ineq.04|
|lesson|rm-07|5|wrong a.basic.exp.06; missing a.basic.exp.05|
|lesson|rm-08|3|추가 문제 없음|
|lesson|rm-09|4|missing a.basic.poly.factor.03|
|lesson|rm-10|3|missing a.basic.eq.solve.03|
|lesson|rm-11-w1|2|missing a.quad.disc.03|
|lesson|rm-11|2|missing a.basic.eq.disc.02; missing a.basic.eq.disc.04; missing a.quad.disc.01; missing a.basic.func.eq.01|
|lesson|rm-12|3|추가 문제 없음|
|lesson|rm-13|2|추가 문제 없음|
|lesson|rm-14|3|missing a.basic.func.comp.08|
|lesson|rm-15|4|wrong a.basic.func.graph.02|
|lesson|rm-16|3|추가 문제 없음|
|lesson|rm-17|1|missing a.basic.func.move.01|
|lesson|rm-18|1|추가 문제 없음|
|lesson|rm-19|1|추가 문제 없음|
|lesson|rm-20|2|추가 문제 없음|
|lesson|rm-21-w1|3|추가 문제 없음|
|lesson|rm-21|4|추가 문제 없음|
|lesson|rm-22-1|5|missing a.basic.func.graph.02; missing a.quad.graph.06|
|lesson|rm-22-w1|2|추가 문제 없음|
|lesson|rm-22-w2|1|추가 문제 없음|
|lesson|rm-22-w3|1|추가 문제 없음|
|lesson|rm-22-w4|2|missing a.quad.graph.04|
|lesson|rm-22-w5|1|추가 문제 없음|
|lesson|rm-22-w6|2|추가 문제 없음|
|lesson|rm-22-w7|1|추가 문제 없음|
|concept|c.equation|1|추가 문제 없음|
|concept|c.quadratic-expr|1|추가 문제 없음|
|concept|c.quadratic-eq|1|wrong a.basic.eq.solve.01|
|concept|c.equality-props|1|추가 문제 없음|
|concept|c.perfect-square|1|추가 문제 없음|
|concept|c.fraction-props|1|추가 문제 없음|
|concept|c.sqrt-props|1|missing a.basic.eq.solve.02|
|concept|c.quadratic-formula|1|추가 문제 없음|
|concept|c.discriminant|1|추가 문제 없음|
|concept|c.discriminant-meaning|1|추가 문제 없음|
|concept|c.graph-xaxis|1|추가 문제 없음|
|concept|c.ineq-props|1|추가 문제 없음|
|concept|c.integer|1|추가 문제 없음|
|concept|c.rational|1|추가 문제 없음|
|concept|c.irrational|1|추가 문제 없음|
|concept|c.real|1|추가 문제 없음|
|concept|c.real-square|1|wrong a.basic.number.06|
|concept|c.term|1|추가 문제 없음|
|concept|c.coefficient|1|추가 문제 없음|
|concept|c.exponent-degree|1|추가 문제 없음|
|concept|c.like-terms|1|추가 문제 없음|
|concept|c.distributive|1|추가 문제 없음|
|concept|c.reciprocal|1|추가 문제 없음|
|concept|c.common-factor|1|추가 문제 없음|
|concept|c.fraction|1|추가 문제 없음|
|concept|c.reduce|1|추가 문제 없음|
|concept|c.fraction-add|1|추가 문제 없음|
|concept|c.fraction-mul|1|추가 문제 없음|
|concept|c.complex-fraction|1|추가 문제 없음|
|concept|c.equality|1|추가 문제 없음|
|concept|c.linear-eq-solve|1|추가 문제 없음|
|concept|c.inequality|1|추가 문제 없음|
|concept|c.linear-ineq-solve|1|추가 문제 없음|
|concept|c.power|1|추가 문제 없음|
|concept|c.exp-add|2|추가 문제 없음|
|concept|c.exp-sub|2|wrong a.basic.exp.06|
|concept|c.exp-dist|1|missing a.basic.exp.05|
|concept|c.sqrt|1|추가 문제 없음|
|concept|c.sqrt-mul|1|추가 문제 없음|
|concept|c.factoring|1|wrong a.basic.poly.factor.01|
|concept|c.cross-mult|1|missing a.basic.poly.factor.05|
|concept|c.diff-squares|1|추가 문제 없음|
|concept|c.sqrt-solve|1|추가 문제 없음|
|concept|c.zero-product|1|추가 문제 없음|
|concept|c.root-coef|1|추가 문제 없음|
|concept|c.function|1|추가 문제 없음|
|concept|c.domain-range|1|추가 문제 없음|
|concept|c.function-condition|1|추가 문제 없음|
|concept|c.function-notation|1|추가 문제 없음|
|concept|c.composite|1|추가 문제 없음|
|concept|c.composite-notation|1|추가 문제 없음|
|concept|c.one-to-one|1|추가 문제 없음|
|concept|c.inverse|2|추가 문제 없음|
|concept|c.coordinate-plane|1|추가 문제 없음|
|concept|c.function-graph|1|wrong a.basic.func.graph.02|
|concept|c.point-on-graph|2|추가 문제 없음|
|concept|c.eq-graph|1|추가 문제 없음|
|concept|c.ineq-graph|1|추가 문제 없음|
|concept|c.translation|1|추가 문제 없음|
|concept|c.reflection|1|추가 문제 없음|
|concept|c.function-framework|1|추가 문제 없음|
|concept|c.constant-function|1|추가 문제 없음|
|concept|c.vertical-line|1|추가 문제 없음|
|concept|c.quad-forms|1|추가 문제 없음|
|concept|c.parabola-basic|1|wrong a.quad.graph.02|
|concept|c.parabola-a|1|추가 문제 없음|
|concept|c.vertex-form|1|missing a.quad.graph.06|
|concept|c.linear-function|1|wrong a.linear.04|
|concept|c.slope|1|추가 문제 없음|
|concept|c.intercepts|1|추가 문제 없음|
|concept|c.slope-intercept|1|추가 문제 없음|
|concept|c.point-slope|1|추가 문제 없음|
|concept|c.quad-standardize|1|추가 문제 없음|
|concept|c.quad-maxmin|2|추가 문제 없음|
|concept|c.quad-inequality|2|추가 문제 없음|
|legacy|root-math/01-1|1|추가 문제 없음|
|legacy|root-math/01-2|2|추가 문제 없음|
|legacy|root-math/01-3|1|추가 문제 없음|
|legacy|root-math/01-4|1|추가 문제 없음|
|legacy|root-math/02-1|1|추가 문제 없음|
|legacy|root-math/02-2|1|추가 문제 없음|
|legacy|root-math/02-3|1|추가 문제 없음|
|legacy|root-math/02-4|1|추가 문제 없음|
|legacy|root-math/02-5|1|추가 문제 없음|
|legacy|root-math/03-1|2|추가 문제 없음|
|legacy|root-math/03-2|1|추가 문제 없음|
|legacy|root-math/04-1|1|추가 문제 없음|
|legacy|root-math/04-2|1|추가 문제 없음|
|legacy|root-math/04-3|1|추가 문제 없음|
|legacy|root-math/04-4|1|추가 문제 없음|
|legacy|root-math/04-5|2|추가 문제 없음|
|legacy|root-math/04-6|1|추가 문제 없음|
|legacy|root-math/05-1|1|추가 문제 없음|
|legacy|root-math/05-2|1|추가 문제 없음|
|legacy|root-math/05-3|1|추가 문제 없음|
|legacy|root-math/05-4|2|추가 문제 없음|
|legacy|root-math/06-1|1|추가 문제 없음|
|legacy|root-math/06-2|1|추가 문제 없음|
|legacy|root-math/06-3|1|추가 문제 없음|
|legacy|root-math/07-1|3|추가 문제 없음|
|legacy|root-math/07-2|2|wrong a.basic.exp.06|
|legacy|root-math/07-3|2|추가 문제 없음|
|legacy|root-math/08-1|1|추가 문제 없음|
|legacy|root-math/08-2|1|추가 문제 없음|
|legacy|root-math/08-3|1|추가 문제 없음|
|legacy|root-math/12-1|1|추가 문제 없음|
|legacy|root-math/12-2|1|추가 문제 없음|
|legacy|root-math/12-3|1|추가 문제 없음|
|legacy|root-math/13-1|1|추가 문제 없음|
|legacy|root-math/13-2|1|추가 문제 없음|
|legacy|root-math/14-1|2|추가 문제 없음|
|legacy|root-math/14-2|1|추가 문제 없음|
|legacy|root-math/15-1|1|추가 문제 없음|
|legacy|root-math/15-2|1|추가 문제 없음|
|legacy|root-math/16-1|1|추가 문제 없음|
|legacy|root-math/16-2|1|추가 문제 없음|
|legacy|root-math/17-1|1|추가 문제 없음|
|legacy|root-math/18-1|1|추가 문제 없음|
|legacy|root-math/19-1|1|추가 문제 없음|
|legacy|root-math/20-1|2|추가 문제 없음|

## 교재 직접 근거를 찾지 못한 능력

아래는 제공된 9권의 해당 주제 전체 대조와 관련 용어의 전권 검색으로 **직접 근거를 확인하지 못한 항목**이다. 자료에 없다는 것이 편입 범위 밖이거나 출제되지 않는다는 뜻은 아니다. 부분 근거가 있는 경우 무엇이 확인됐는지 구분했다. 이 중 다른 기준으로 move인 복소수 n제곱근 외에는 수학적 타당성을 인정해 ok로 두되 확신을 medium으로 표시했다.

|능력|미확인 내용 또는 부분 근거|
|---|---|
|a.diff-04.s2.04|코시 평균값정리|
|a.integ-01.s3.06|표를 이용한 반복 부분적분(반복 부분적분 자체는 근거 있음)|
|a.integ-02.s4.03|수치적분 근삿값 오차한계|
|a.integ-03.s3.05|베타함수와 감마함수의 관계|
|a.linalg-01.s2.05|에르미트·유니터리|
|a.linalg-01.s3.07|블록 삼각행렬 행렬식|
|a.linalg-02.s2.04|가우스-조던 [A\|I] 역행렬 절차(연립방정식 소거법은 근거 있음)|
|a.linalg-06.s2.05|합공간·교집합 차원 공식|
|a.linalg-07.s2.05|대각화 행렬지수|
|a.linalg-09.s1.06|QR 분해|
|a.multi-02.s1.03|연립 음함수 미분|
|a.multi-03.s3.06|가속도 접선·법선 분해|
|a.multi-04.s3.02|알려진 급수의 대입·곱으로 이변수 Taylor 전개|
|a.multi-05.s6.03|주변밀도 부분만 직접 근거 없음(기댓값은 multi-05-s6-c1, multi-05-app-s6-01)|
|a.multi-06.s4.03|관성모멘트|
|a.multi-09.s1.03|벡터장 화살표 그림|
|a.engmath-07.s1.05|고계 미분방정식을 1계 연립으로 바꾸기(반대 방향 소거법은 근거 있음)|
|a.engmath-08.s1.03|로지스틱 모델|
|a.engmath-08.s1.05|저항 낙하|
|a.engmath-08.s2.03|과감쇠·임계·부족감쇠 분류|
|a.engmath-08.s2.04|공명 조건|
|a.multi-08.s2.03|급수전개를 이용한 정적분 근삿값|
|a.engmath-09.s8.01|라플라스 변환으로 연립미분방정식 풀기|
|a.engmath-10.s1.03|반구간 푸리에 전개|
|a.engmath-10.s1.06|파르스발 등식|
|a.engmath-10.s2.04|이동 성질 부분 직접 근거 없음; 미분 성질은 engmath-10-s2-c3|
|a.seq.basic.02|등차수열 합|
|a.seq.basic.05|등차중항·등비중항|
|a.seq.basic.06|부분합에서 일반항|
|a.prob.perm.03|이웃/비이웃 조건 배열|
|a.prob.perm.04|원순열|
|a.prob.binom.05|다항정리|
|a.prob.prob.09|베이즈 정리|
|a.prob.stat.02|이산확률변수 기댓값·분산 직접 개념·문제|
|a.prob.stat.04|이항분포 평균·분산|
|a.prob.stat.06|정규분포 표준화|
|a.prob.stat.07|표본평균 분포·모평균 추정|
|a.prob.stat.03|분산 변환 직접 근거 없음; 평균 변환은 t100-12-bank-044|
|a.complex.to_rect.04|복소수의 n제곱근 일반해|

보완된 근거: a.seq.induction.01은 기초 주제에 직접 설명이 없으나 engmath-06-test-10에서 점화식으로 계수를 계산한다. a.prob.stat.05는 일변수 직접 예제는 찾지 못했지만 multi-05-s6-c1, multi-05-app-s6-01에서 연속밀도 적분확률 원리를 확인했다. a.engmath-06.s2.05의 수렴반지름 하한은 multi-08-test-06으로 보완했다. 이들은 “교재 어디에도 근거 없음”으로 단정하지 않았다.

## 부분 결과에서 재검토한 판정

a.exp.law.02, a.log.prop.02는 기존 high/fix에서 **ok로 환원**했다. 수행 능력 문장이 ±·절댓값·정의역 확인을 배제한 것은 아니므로 조건이 문장에 나열되지 않았다는 이유만으로 수학적 오류를 단정하는 것은 과도하다. camp-11-drill-03에서 로그 변형으로 유효한 해를 잃는 문제는 교재 해설의 문제로 분리했다.

## 과목 간 중복·누락 최종 대조

- 같은 수학 기초 과목의 공통인수 묶기(basic.expr.09/basic.poly.factor.03)는 조작·대상·평가 수준이 구분되지 않아 병합을 제안했다. 함수 평행이동 프레임 및 복소수 편각·극형식 중복은 medium 목록에 기록했다.
- 일반 함수의 합성·역함수와 개별 함수 적용, 평면과 공간의 접선·곡률·직선·거리, 일변수와 다변수 극한·미분, 부정적분과 정적분, 행렬 고윳값과 미분방정식 적용은 의도적 확장으로 인정했다.
- 공간곡선 매개화와 선적분용 매개화, 기울기벡터 계산과 벡터장 구성, 매클로린 함수 전개와 수치급수 합 계산도 목적·평가 범위가 달라 병합하지 않았다.
- 소거합·극곡선 접선·곡률·회전체 부피의 파푸스 정리·매개곡면 넓이처럼 다른 항목에 이미 포함된 내용은 누락에서 제외했다. 반면 표면적 파푸스, 곡선·곡면 질량중심, 역함수 2계 미분계수 등은 기존 능력과 구분되는 수행으로 남겼다.

## 기계 검증

- 원본 능력 ID 수: 933 / 결과 항목 수: 933 / 결과 고유 ID 수: 933.
- 원본에만 있는 ID: 0 / 결과에만 있는 ID: 0 / 중복 ID: 0.
- 강의 31 + 개념 75 + legacy 45 = 151개 참조 확인. 참조 파일·노드·legacy action 존재 확인.
- 모든 wrong 연결은 현재 연결에 실제 존재, 모든 missing 연결은 현재 연결에 없음.
- 누락 제안의 topic 및 모든 연결 문제의 ability ID가 원본 목록에 존재함을 확인.
- 보고서 집계는 JSON으로부터 산출. 검토용 결과 파일 외 원본 변경 없음.

## 확인하지 못한 것과 이유

- 제공 교재 밖의 대학별 최신 모집요강·전체 기출 빈도는 조사하지 않았다. 따라서 범위 밖·거의 미출제라는 확정 판정은 하지 않았고 remove는 0건이다. 직접 교재 근거 미확인 항목의 시험 대비 우선순위는 별도 결정이 필요하다.
- 허용되지 않은 원본 PDF·assets의 그림·페이지는 열지 않았다. JSON의 개념 본문·문제·해설을 근거로 검토했으므로 전사 누락이나 원본 그림에만 있는 정보까지 보증하지 않는다.
- 모든 교재 문항의 정답을 독립적으로 재계산하는 정오표 작업은 하지 않았다. 일부 명백한 반례·오기는 능력 판단 시 교차 확인했다. 예: 선형대수 론스키안 역방향, engmath-10-s1-c3의 기함수 차에 관한 오기, engmath-09-test-11의 라플라스 수렴영역 밖 값 대입은 교재 일치만으로 정답으로 취급하지 않았다.
- 강의 JSON과 개념·legacy 문장은 모두 읽었지만 브라우저 실행·음성 청취·운영 DB의 실제 연결값은 확인하지 않았다. 연결 검토의 대상은 요청한 저장소 파일이다.
- 실제 학생 문항 응답과 평가 데이터가 없으므로 크기 판정은 “한두 문항으로 확인 가능한가”에 대한 설계 판단이다. 확신이 낮거나 표현 취향 수준인 사항은 오류로 올리지 않았다. 미검토로 남긴 능력·연결 참조는 없다.

## 전체 구조에 대한 의견

주제 key를 다른 책의 단원에서도 재사용하는 구조는 유용하지만, key의 접두어와 현재 과목이 일치하지 않는다. 예를 들어 engmath-01/02는 다변수미적분, multi-07/08은 적분법, integ-04는 대수와 기하에 속한다. 탐색·집계는 ID 접두어가 아니라 master.json의 소속을 기준으로 해야 한다.

성취 능력, 개념 정의, 학습 순서 안내가 일부 섞여 있다. 정의 노드의 연결은 선수 개념 관계로, 실제 수행을 가르치는 강의의 연결은 학습 근거로 구분하면 완료 판정의 과잉 전이를 막을 수 있다. 이 검토는 스키마나 원본을 바꾸지 않고 문제와 제안만 기록했다.

병합·이동을 채택해도 이미 사용한 id는 재번호·삭제하지 말고 소속/별칭/평가 관계로 관리하는 편이 원칙에 맞는다. 범위가 지나치게 좁은 complex.to_rect에 복소수 연산이 모인 문제는 개별 이동 대신 주제 표시 범위를 조정하는 방법도 있다. 최종 구조 변경은 별도 결정 사항이다.
