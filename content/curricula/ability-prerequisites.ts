/** Content-authored prerequisites. Each row is an explicit claim, never list order or spatial proximity.
 * Syntax: source IDs > target IDs | explanation. Multiple sources are AND requirements.
 * This is an editorial first edition, not a teacher-reviewed or empirically validated mastery model.
 */
export const prerequisiteRules = String.raw`
basic.number.01 > basic.number.02 | 수 체계의 포함 관계를 알아야 유리수와 무리수를 분류할 수 있다.
basic.number.03 > basic.number.04 | 수직선에서의 위치를 이용해 실수의 대소를 비교한다.
basic.number.05 > basic.number.06 | 음수의 곱셈 규칙으로 거듭제곱의 부호를 정한다.
basic.number.06 > basic.number.07 | 양수와 음수의 제곱 부호를 이용한다.
basic.expr.02 > basic.expr.03 | 생략된 연산 기호를 읽어 식의 항을 구분한다.
basic.expr.03 > basic.expr.04,basic.expr.06 | 항의 구분을 이용해 계수와 차수를 읽고 동류항을 모은다.
basic.number.05,basic.expr.02 > basic.expr.05 | 수를 대입한 뒤 부호가 있는 연산을 수행한다.
basic.expr.07 > basic.expr.08,basic.expr.09 | 분배법칙을 적용하거나 역으로 적용해 괄호를 풀고 공통인수를 묶는다.
basic.fraction.01 > basic.fraction.02,basic.fraction.04,basic.fraction.07,basic.fraction.08 | 분자와 분모의 의미를 이용해 분수의 계산과 표현 조건을 다룬다.
basic.fraction.02 > basic.fraction.03 | 분수의 동치 표현을 이용해 분모를 통일한다.
basic.fraction.04 > basic.fraction.05 | 분수로 나누는 연산을 이용해 번분수를 정리한다.
basic.number.05,basic.fraction.04 > basic.fraction.06 | 음수의 부호 규칙과 분수 연산을 함께 적용한다.
basic.number.03 > basic.abs.01 | 수직선에서 원점까지의 거리를 절댓값으로 해석한다.
basic.abs.01 > basic.abs.02,basic.abs.03 | 거리와 부호 조건으로 절댓값을 계산하거나 기호를 없앤다.
basic.abs.03,basic.equality.03 > basic.abs.04 | 부호별로 나눈 일차방정식을 푼다.
basic.abs.03,basic.ineq.03 > basic.abs.05 | 부호별로 나눈 일차부등식을 푼다.
basic.abs.03 > basic.abs.06 | 각 절댓값의 내부 부호에 따라 구간을 나눈다.
basic.fraction.04,basic.equality.03 > basic.ratio.01 | 비례식을 등식으로 바꾸어 미지수를 계산한다.
basic.fraction.07 > basic.ratio.02 | 분수·소수 표현을 백분율로 바꾼다.
basic.expr.01 > basic.ratio.03,basic.ratio.07 | 수량의 관계를 문자와 비례상수로 표현한다.
basic.ratio.01,basic.expr.01 > basic.ratio.04,basic.ratio.05 | 농도와 거리의 관계식을 세우고 비례식을 푼다.
basic.ratio.02 > basic.ratio.06 | 변화량을 기준량에 대한 백분율로 계산한다.
basic.equality.01 > basic.equality.02 | 등식의 의미를 바탕으로 양변에 같은 연산을 적용한다.
basic.equality.02,basic.expr.06 > basic.equality.03 | 등식의 성질과 동류항 정리로 일차방정식을 푼다.
basic.equality.03,basic.fraction.03 > basic.equality.04 | 분수 계수를 정리한 뒤 일차방정식을 푼다.
basic.expr.05 > basic.equality.05 | 해를 원래 식에 대입해 양변을 비교한다.
basic.equality.02 > basic.equality.06 | 등식의 성질로 원하는 문자를 고립시킨다.
basic.equality.01,basic.expr.04 > basic.equality.07 | 항등식에서 같은 차수의 계수를 비교한다.
basic.ineq.01,basic.number.05 > basic.ineq.02 | 음수를 곱할 때 수의 대소 관계가 뒤집힘을 이용한다.
basic.ineq.02,basic.expr.06 > basic.ineq.03 | 부등호 방향을 보존하며 항을 정리한다.
basic.ineq.01,basic.number.03 > basic.ineq.04 | 부등호의 범위를 수직선과 구간으로 표현한다.
basic.ineq.03,basic.ineq.04 > basic.ineq.05 | 각 부등식의 해의 공통 범위를 구한다.
basic.expr.01,basic.ineq.03 > basic.ineq.06 | 상황을 부등식으로 모델링하고 해를 계산한다.
basic.amgm.01 > basic.amgm.02 | 두 평균의 의미를 바탕으로 등호 조건을 해석한다.
basic.amgm.02 > basic.amgm.03,basic.amgm.04 | 등호 조건을 확인하며 합이나 곱의 경계를 구한다.
basic.amgm.02,basic.fraction.04 > basic.amgm.05 | 조화평균을 분수로 표현하고 평균 사이의 부등식을 비교한다.
basic.exp.01 > basic.exp.02,basic.exp.03,basic.exp.04 | 거듭제곱의 뜻으로 지수법칙을 적용한다.
basic.exp.04 > basic.exp.05 | 곱과 몫의 거듭제곱 법칙을 역으로 적용한다.
basic.exp.02,basic.fraction.08 > basic.exp.06 | 나눗셈 지수법칙을 확장하고 밑이 0인 경우를 구분한다.
basic.exp.01 > basic.root.01 | 제곱의 역관계로 제곱근을 해석한다.
basic.root.01,basic.number.07 > basic.root.02 | 실수의 제곱이 음수가 아님을 이용해 실수 제곱근을 판단한다.
basic.root.01 > basic.root.03,basic.root.04 | 제곱근의 정의를 이용해 인수를 꺼내고 곱과 몫을 계산한다.
basic.root.03,basic.expr.06 > basic.root.05 | 같은 근호 부분을 동류항으로 모은다.
basic.root.01,basic.abs.03 > basic.root.06 | 제곱근의 비음수 조건을 절댓값으로 표현한다.
basic.root.04,basic.fraction.02 > basic.root.07 | 분모와 분자에 같은 근호를 곱하고 약분한다.
basic.root.04,basic.poly.factor.01 > basic.root.08,basic.root.09 | 합차공식과 완전제곱 전개를 이용해 근호를 정리한다.
basic.expr.07,basic.exp.02 > basic.poly.factor.01,basic.poly.factor.02 | 분배법칙과 지수법칙으로 다항식 곱을 전개한다.
basic.expr.09 > basic.poly.factor.03 | 공통인수 묶기를 다항식에 적용한다.
basic.poly.factor.01 > basic.poly.factor.04,basic.poly.factor.05,basic.poly.factor.06 | 곱셈공식의 역관계로 이차식을 인수분해한다.
basic.poly.factor.02 > basic.poly.factor.07 | 세제곱 곱셈공식을 역으로 적용한다.
basic.poly.factor.05,basic.expr.05 > basic.poly.factor.08 | 반복되는 식을 치환하고 인수분해한 뒤 복원한다.
basic.poly.factor.01,basic.expr.05 > basic.poly.factor.09 | 곱셈공식의 변형식에 값을 대입한다.
basic.expr.07,basic.expr.09 > basic.poly.factor.10 | 전개와 공통인수 묶기의 역관계를 구분한다.
basic.expr.06,basic.expr.07 > basic.poly.div.01 | 항을 차수별로 정리하고 곱을 빼며 나눈다.
basic.poly.div.01 > basic.poly.div.02,basic.poly.div.03 | 다항식 나눗셈의 몫·나머지 구조를 이용한다.
basic.poly.div.03 > basic.poly.div.04 | 나머지가 0인 조건으로 일차식 인수를 판별한다.
basic.poly.div.02,basic.poly.div.04 > basic.poly.div.05 | 인수정리로 찾은 인수를 조립제법으로 나눈다.
basic.fraction.02,basic.fraction.03,basic.poly.factor.03 > basic.frac.01 | 다항식 인수를 이용해 유리식을 약분하고 통분한다.
basic.frac.01,basic.fraction.04 > basic.frac.02 | 유리식의 공통분모와 곱·몫 연산을 적용한다.
basic.poly.div.01 > basic.frac.03 | 다항식 나눗셈으로 분자의 차수를 낮춘다.
basic.equality.07,basic.frac.02 > basic.frac.04,basic.frac.05,basic.frac.06 | 부분분수의 미정계수를 항등식으로 결정한다.
basic.eq.imag.01,basic.root.01 > basic.eq.imag.02 | 음수의 제곱근을 허수 단위로 나타낸다.
basic.eq.imag.01 > basic.eq.imag.03 | 실수 성분과 허수 단위의 계수를 구분한다.
basic.eq.imag.03,basic.expr.07 > basic.eq.imag.04 | 복소수의 성분을 모으고 분배법칙으로 곱한다.
basic.eq.imag.04 > basic.eq.imag.05 | 켤레복소수를 곱하여 분모를 실수로 만든다.
basic.poly.factor.05,basic.equality.03 > basic.eq.solve.01 | 인수분해한 각 일차인수의 영점을 구한다.
basic.root.01,basic.equality.02 > basic.eq.solve.02 | 제곱 항을 고립시킨 뒤 양쪽 제곱근을 취한다.
basic.poly.factor.01,basic.eq.solve.02 > basic.eq.solve.03 | 완전제곱식을 만든 뒤 제곱근으로 푼다.
basic.eq.solve.07 > basic.eq.solve.04,basic.eq.solve.06 | 이차항·일차항·상수항의 계수와 근의 합·곱을 연결한다.
basic.eq.solve.04,basic.poly.factor.01 > basic.eq.solve.05 | 대칭식을 근의 합과 곱으로 변형한다.
basic.expr.04 > basic.eq.solve.07 | 차수와 계수를 읽어 이차방정식의 표준형을 확인한다.
basic.eq.solve.07,basic.root.04,basic.fraction.04 > basic.eq.disc.01 | 계수를 근의 공식에 대입하고 근호와 분수를 계산한다.
basic.eq.disc.01 > basic.eq.disc.02,basic.eq.disc.03 | 근의 공식에서 짝수 계수형과 판별식을 읽는다.
basic.eq.disc.03,basic.ineq.03 > basic.eq.disc.04 | 판별식의 부호 조건을 방정식이나 부등식으로 푼다.
basic.func.def.01 > basic.func.def.02,basic.func.def.05 | 함수의 대응 관계로 입력·출력 집합과 일대일성을 판단한다.
basic.expr.05 > basic.func.def.03 | 함수식에 입력값을 대입한다.
basic.fraction.08,basic.root.02,basic.func.def.02 > basic.func.def.04 | 분모와 근호의 정의 조건을 입력의 범위로 해석한다.
basic.func.def.03 > basic.func.comp.01 | 한 함수의 출력을 다른 함수의 입력으로 읽는다.
basic.func.comp.01 > basic.func.comp.02,basic.func.comp.03 | 합성의 순서에 따라 함수식을 대입한다.
basic.func.def.05 > basic.func.comp.04 | 일대일 대응 여부로 역함수 존재를 판단한다.
basic.func.comp.04 > basic.func.comp.05 | 역함수의 입력과 출력을 원함수에서 뒤바꾼다.
basic.func.comp.04,basic.equality.06 > basic.func.comp.06 | 변수를 고립시키고 입력·출력의 역할을 바꾼다.
basic.func.comp.04,basic.func.graph.01 > basic.func.comp.07 | 입력과 출력의 교환을 좌표 교환으로 표현한다.
basic.func.comp.02,basic.func.comp.05 > basic.func.comp.08 | 합성의 대입과 역함수 관계를 함께 적용한다.
basic.func.comp.02,basic.equality.06 > basic.func.comp.09 | 합성식을 정리해 알려지지 않은 함수를 구한다.
basic.func.graph.01,basic.func.def.03 > basic.func.graph.02,basic.func.graph.03,basic.func.graph.04 | 함숫값과 좌표를 연결하여 점을 그리고 대입한다.
basic.func.graph.01,basic.func.def.02 > basic.func.graph.05,basic.func.graph.07 | 그래프의 점을 함수의 입력과 출력으로 읽는다.
basic.func.graph.05,basic.number.04 > basic.func.graph.06 | 입력이 증가할 때 출력값의 대소를 비교한다.
basic.func.graph.03 > basic.func.eq.01,basic.func.eq.02 | 그래프의 교점을 두 관계식을 동시에 만족하는 값으로 읽는다.
basic.func.graph.05,basic.ineq.01 > basic.func.eq.03 | 그래프의 높이 차이를 부등호로 해석한다.
basic.equality.03,basic.func.eq.02 > basic.func.eq.04 | 두 관계식을 함께 풀어 교점 좌표를 계산한다.
basic.func.graph.01 > basic.func.move.01 | 좌표에 이동량을 더한다.
basic.func.move.01,basic.func.graph.07 > basic.func.move.02 | 점의 이동을 함수의 관계식으로 바꾼다.
basic.func.graph.01 > basic.func.move.03,basic.func.move.04 | 좌표의 부호 또는 순서를 바꿔 대칭이동을 나타낸다.
basic.func.move.03 > basic.func.move.05 | 대칭이동 후 함수식이 유지되는지 비교한다.
basic.abs.03,basic.func.move.03 > basic.func.move.06 | 부호에 따라 대칭이동할 그래프 부분을 나눈다.
basic.func.def.02,basic.func.graph.05,basic.func.move.02,basic.func.eq.01 > basic.func.frame.01 | 정의역·그래프·이동·영점을 묶어 새 함수를 정리한다.
basic.func.move.02 > basic.func.frame.02 | 기본 그래프의 각 점을 평행이동한다.
const.01 > const.02 | 상수인 좌표의 의미를 수평선과 수직선 방정식으로 확장한다.
basic.func.graph.01 > const.01,linear.01,linear.02 | 좌표평면 위에서 함수의 값과 기울기를 해석한다.
linear.01,basic.equality.03 > linear.03 | 함수값이나 입력을 0으로 놓아 절편을 구한다.
linear.01,linear.03 > linear.04 | 기울기와 절편으로 직선을 그린다.
linear.01,basic.expr.05 > linear.05 | 주어진 점을 직선식에 대입한다.
linear.02,linear.05 > linear.06 | 두 점으로 기울기를 구한 뒤 직선식을 정한다.
linear.01 > linear.07 | 두 직선의 기울기를 비교한다.
basic.func.eq.04 > linear.08 | 두 직선의 방정식을 연립한다.
basic.expr.04 > linear.09 | 항의 차수를 읽어 일차함수를 판별한다.
quad.graph.01 > quad.graph.02,quad.graph.03,quad.graph.07 | 이차함수의 표현형에서 계수와 대칭 구조를 읽는다.
basic.poly.factor.01 > quad.graph.04 | 완전제곱식으로 일반형을 표준형으로 바꾼다.
quad.graph.03,quad.graph.04,linear.03 > quad.graph.05 | 꼭짓점·축·절편으로 포물선을 그린다.
quad.graph.03,basic.func.move.02 > quad.graph.06 | 표준형의 꼭짓점을 이동시킨다.
quad.graph.03,basic.expr.05 > quad.app.01 | 꼭짓점이 정하는 표준형에 한 점을 대입한다.
basic.func.graph.03,basic.equality.03 > quad.app.02 | 세 점의 좌표를 대입한 연립방정식을 푼다.
basic.eq.solve.06,basic.expr.05 > quad.app.03 | 두 근을 갖는 인수형에 나머지 점을 대입한다.
quad.graph.03 > quad.app.04 | 꼭짓점과 그래프의 방향으로 극값을 읽는다.
quad.app.04,basic.func.def.02 > quad.app.05 | 정의역의 끝점과 꼭짓점에서 함숫값을 비교한다.
basic.eq.disc.01,basic.func.eq.02 > quad.app.06 | 직선식을 대입해 이차방정식으로 교점을 구한다.
basic.eq.disc.03 > quad.app.07,quad.disc.01,quad.disc.02,quad.disc.03 | 교점 방정식의 판별식으로 만남의 개수를 판단한다.
basic.expr.01,quad.app.05 > quad.app.08 | 상황을 이차함수로 표현하고 허용 범위에서 최적값을 찾는다.
quad.graph.05,basic.func.eq.03 > quad.ineq.01 | 포물선이 축 위나 아래에 놓이는 구간을 읽는다.
basic.poly.factor.05,basic.ineq.02 > quad.ineq.02 | 일차인수의 부호 조합으로 해를 정한다.
quad.disc.01,quad.ineq.01 > quad.ineq.03,quad.ineq.04 | 실근 개수와 그래프 방향으로 전체 구간의 부호를 판단한다.
quad.ineq.01,basic.eq.solve.06 > quad.ineq.05 | 경계가 되는 근과 부호로 계수 조건을 복원한다.
quad.ineq.01,basic.ineq.05 > quad.ineq.06 | 각 이차부등식 해의 공통 범위를 구한다.
basic.func.graph.02,basic.fraction.08 > rational.graph.01 | 분모의 정의 조건을 확인하며 반비례 그래프를 그린다.
rational.graph.01,basic.func.move.02 > rational.graph.02,rational.graph.04,rational.graph.07 | 기본 반비례 그래프를 이동해 점근선과 대칭을 읽는다.
basic.frac.03 > rational.graph.03 | 유리식을 다항식 부분과 진분수 부분으로 나눈다.
rational.graph.02,basic.func.def.02 > rational.graph.05 | 점근선과 분모 조건으로 입력·출력 범위를 정한다.
basic.func.comp.06,basic.frac.02 > rational.graph.06 | 유리식에서 변수를 고립시켜 역함수를 구한다.
rational.graph.04,basic.func.graph.06 > rational.graph.08 | 그래프의 증감과 구간 끝에서 값을 비교한다.
basic.frac.02,basic.equality.03 > rational.ineq.01 | 공통분모를 곱하여 방정식을 푼다.
rational.ineq.01,basic.fraction.08 > rational.ineq.02 | 계산한 해가 원래 분모 조건을 만족하는지 확인한다.
basic.frac.01,basic.ineq.02 > rational.ineq.03,rational.ineq.04 | 통분한 분자와 분모의 부호를 구간별로 비교한다.
basic.root.02,basic.ineq.03 > irrational.01 | 근호 안이 비음수인 범위를 구한다.
basic.root.01,basic.func.graph.02 > irrational.02 | 제곱근의 값으로 무리함수 그래프를 그린다.
irrational.02,basic.func.move.02 > irrational.03 | 기본 제곱근 그래프를 평행이동한다.
irrational.01,irrational.03 > irrational.04 | 정의역과 그래프에서 가능한 출력값을 읽는다.
basic.func.comp.06,irrational.01 > irrational.05 | 역함수를 구하며 원함수의 정의역을 보존한다.
basic.eq.disc.01,basic.root.01 > irrational.06 | 근호를 고립시킨 뒤 제곱하여 방정식을 푼다.
irrational.06,irrational.01 > irrational.07 | 제곱 전 식과 정의역 조건에 해를 검산한다.
irrational.06,basic.func.eq.02 > irrational.08 | 무리함수와 직선의 교점 방정식을 푼다.
irrational.01,basic.ineq.02 > irrational.09 | 정의 조건과 양변의 부호를 확인한 뒤 부등식을 변형한다.
basic.root.01 > exp.law.01 | 제곱근의 역관계를 거듭제곱근으로 확장한다.
exp.law.01,basic.exp.01 > exp.law.02 | 거듭제곱근을 분수 지수로 표현한다.
exp.law.02,basic.exp.02 > exp.law.03 | 확장된 지수에 지수법칙을 적용한다.
exp.law.03 > exp.law.04 | 밑을 통일하고 지수를 정리한다.
exp.law.03,basic.func.graph.02 > exp.func.01 | 지수의 변화에 따른 함숫값을 그래프로 나타낸다.
exp.func.01 > exp.func.02,exp.func.04,exp.func.05 | 그래프의 증감과 점근선에서 범위와 대소를 읽는다.
exp.func.01,basic.func.move.02 > exp.func.03 | 기본 지수함수의 그래프를 이동한다.
exp.law.04 > exp.eq.01 | 밑을 같게 하여 지수를 비교한다.
exp.eq.01,basic.eq.disc.01 > exp.eq.02 | 지수 표현을 치환해 이차방정식으로 푼다.
log.prop.02 > exp.eq.03 | 로그를 취해 미지수가 있는 지수를 앞으로 꺼낸다.
exp.func.04 > exp.ineq.01,exp.ineq.02 | 밑에 따른 증가·감소 방향으로 지수를 비교한다.
exp.ineq.01,quad.ineq.01 > exp.ineq.03 | 치환한 변수의 범위를 고려해 이차부등식을 푼다.
basic.ratio.06,exp.law.03 > exp.app.01,exp.app.02,exp.app.03 | 일정 비율의 반복 곱을 지수로 표현한다.
exp.law.03 > log.def.01 | 지수방정식의 역관계로 로그를 표현한다.
log.def.01 > log.def.02,log.def.03 | 로그의 정의로 밑·진수 조건과 값을 판단한다.
log.def.01,exp.law.03 > log.prop.01,log.prop.02,log.prop.03,log.prop.04 | 지수법칙과 지수·로그의 역관계로 로그 성질을 적용한다.
log.prop.01,log.prop.02,log.prop.03 > log.prop.05 | 로그 성질을 조합해 식의 값을 정리한다.
log.def.01,basic.func.comp.04 > log.func.01 | 지수함수와 로그함수의 역함수 관계를 해석한다.
log.func.01,exp.func.01 > log.func.02 | 지수함수 그래프를 좌표 교환하여 로그 그래프를 그린다.
log.func.02 > log.func.03,log.func.05,log.func.06 | 로그 그래프에서 정의역·치역과 증감을 읽는다.
log.func.02,basic.func.move.02 > log.func.04 | 로그함수의 그래프를 이동한다.
log.prop.01,log.def.02 > log.eq.01 | 로그 성질로 밑과 진수를 맞추고 정의 조건을 확인한다.
log.eq.01,basic.eq.disc.01 > log.eq.02 | 로그 표현을 치환하여 이차방정식으로 푼다.
log.def.02 > log.eq.03 | 해가 진수와 밑의 정의 조건에 맞는지 확인한다.
log.func.05,basic.ineq.03 > log.eq.04 | 로그함수의 단조성으로 진수 부등식을 푼다.
log.eq.04,log.def.02 > log.eq.05 | 로그부등식의 해와 정의 조건의 교집합을 구한다.
log.def.03 > log.common.01,log.common.02 | 밑이 10인 로그의 수치를 해석한다.
log.common.01 > log.common.03,log.common.04,log.common.06 | 로그의 정수·소수 부분을 10의 거듭제곱 자리와 연결한다.
log.prop.03 > log.common.05 | 밑의 변환으로 자연로그와 상용로그를 바꾼다.
log.def.01,basic.expr.05 > log.app.01 | 주어진 로그 척도식에 값을 대입한다.
exp.app.01,exp.eq.03 > log.app.02 | 지수 성장식에서 시간을 로그로 고립시킨다.
trig.radian.01 > trig.radian.03,trig.radian.04 | 중심각을 라디안으로 나타내어 호와 부채꼴 공식을 적용한다.
trig.radian.02,basic.func.graph.01 > trig.def.02,trig.def.03 | 동경의 좌표와 사분면으로 삼각함수 값과 부호를 정한다.
trig.def.01 > trig.def.04 | 특수 직각삼각형의 변의 비로 특수각 값을 구한다.
trig.def.02 > trig.def.05,trig.def.06 | 단위원의 좌표와 사인·코사인의 비를 사용한다.
trig.def.05,trig.def.06 > trig.def.07 | 피타고라스 항등식을 코사인의 제곱으로 나눈다.
trig.def.02,trig.radian.01 > trig.graph.01,trig.graph.02 | 각에 따른 삼각함수 값을 주기적인 그래프로 나타낸다.
trig.graph.01,basic.func.move.02 > trig.graph.03,trig.graph.04 | 삼각함수 기본 그래프의 확대와 이동을 읽는다.
trig.graph.01,quad.app.05 > trig.graph.05 | 삼각함수 값의 범위를 고려해 치환된 함수의 최적값을 구한다.
trig.graph.03 > trig.graph.06 | 진폭과 주기를 실제 주기 현상에 맞춘다.
trig.def.02,trig.def.03 > trig.prop.01,trig.prop.02,trig.prop.03 | 단위원의 대칭과 회전을 이용해 각을 바꾼다.
trig.prop.01,trig.prop.02,trig.prop.03 > trig.prop.04 | 각 변환 공식을 조합해 일반각을 환원한다.
trig.def.01 > trig.table.01 | 표의 각과 삼각비 항목을 대응시킨다.
trig.table.01,trig.prop.04 > trig.table.02 | 일반각을 표에서 찾을 수 있는 각으로 환원한다.
trig.def.05 > trig.add.01 | 사인·코사인의 관계를 사용해 합각의 값을 계산한다.
trig.add.01,linear.01 > trig.add.02 | 기울기를 탄젠트로 해석하여 각의 차를 계산한다.
trig.add.01 > trig.add.03,trig.add.04,trig.add.05,trig.add.06 | 덧셈정리를 특수화하거나 더하고 빼서 항등식을 만든다.
trig.add.01 > trig.comp.01 | 덧셈정리를 역으로 적용해 하나의 삼각함수로 합성한다.
trig.comp.01,trig.graph.03 > trig.comp.02 | 합성된 삼각함수의 진폭으로 최적값을 구한다.
trig.graph.01,trig.graph.02 > trig.eq.01,trig.eq.04 | 삼각함수 그래프에서 주어진 값이나 부호의 구간을 읽는다.
trig.eq.01,trig.def.05 > trig.eq.02 | 항등식으로 한 종류의 삼각함수에 대한 방정식을 만든다.
trig.eq.01,trig.graph.03 > trig.eq.03 | 주기만큼 이동한 모든 해를 표현한다.
trig.def.01 > trig.app.01,trig.app.03,trig.app.05 | 삼각비를 이용해 삼각형의 변과 넓이 공식을 적용한다.
trig.app.01 > trig.app.02 | 사인법칙에서 외접원의 지름을 읽는다.
trig.app.03 > trig.app.04 | 코사인법칙을 각의 코사인에 대해 정리한다.
trig.app.04,trig.app.05 > trig.app.06 | 세 변으로 각을 결정한 뒤 넓이를 구한다.
basic.func.comp.04,trig.graph.01 > inv.trig.01 | 삼각함수가 일대일이 되도록 구간을 제한한다.
inv.trig.01 > inv.trig.02,inv.trig.07 | 제한한 구간을 역함수의 치역으로 읽는다.
inv.trig.02,trig.def.04 > inv.trig.03 | 주값 범위에서 삼각함수의 역값을 찾는다.
inv.trig.02,basic.func.comp.07 > inv.trig.04 | 제한된 삼각함수 그래프의 좌표를 교환한다.
inv.trig.03,basic.func.comp.02 > inv.trig.05 | 정의역과 주값을 지키며 합성 값을 계산한다.
inv.trig.02,trig.prop.03 > inv.trig.06 | 여각 관계를 역삼각함수의 주값 범위에서 해석한다.
exp.func.01 > diff-01.s2.01 | 지수함수의 조합으로 쌍곡선함수를 정의한다.
diff-01.s2.01 > diff-01.s2.02,diff-01.s2.03,diff-01.s2.04,diff-01.s2.05 | 지수함수 표현을 계산하고 변형한다.
diff-01.s2.01,log.def.01,basic.func.comp.06 > diff-01.s2.06,diff-01.s2.07 | 쌍곡선함수의 식을 역으로 풀고 일대일 구간을 확인한다.
seq.basic.01 > seq.basic.02 | 등차수열의 항 구조를 이용해 합을 구한다.
seq.basic.03 > seq.basic.04 | 등비수열의 일정한 비를 이용해 합을 구한다.
seq.basic.01,seq.basic.03 > seq.basic.05 | 연속한 세 항의 관계로 중항을 구한다.
seq.sigma.01 > seq.basic.06 | 연속한 두 부분합의 차로 일반항을 구한다.
seq.sigma.01 > seq.sigma.02,seq.sigma.03 | 합 기호를 풀고 성질과 합 공식을 적용한다.
seq.sigma.02,basic.frac.04 > seq.sigma.04 | 부분분수 분해로 상쇄되는 항을 만든다.
seq.sigma.02,basic.root.08 > seq.sigma.05 | 유리화하여 상쇄되는 항을 만든다.
basic.expr.05 > seq.induction.01 | 점화식에 앞 항을 대입한다.
seq.induction.02,basic.equality.01 > seq.induction.03 | 귀납 가정과 다음 단계의 등식을 구분하여 증명한다.
seq.induction.02,basic.ineq.02 > seq.induction.04 | 귀납 가정에서 부등호를 보존하며 다음 단계를 보인다.
basic.func.graph.01,basic.root.01 > circle.01 | 좌표 차이와 제곱근으로 두 점 사이 거리를 계산한다.
circle.01 > circle.02 | 중심으로부터 거리가 일정한 점들의 식을 세운다.
circle.02,basic.poly.factor.01 > circle.03 | 완전제곱식으로 원의 중심과 반지름을 읽는다.
circle.02,basic.equality.03 > circle.04 | 세 점을 원의 일반형에 대입해 계수를 구한다.
linear.05,circle.01 > circle.05 | 직선과 점 사이 최단거리를 좌표로 해석한다.
circle.05,circle.02 > circle.06 | 중심과 직선 사이 거리와 반지름을 비교한다.
circle.02,linear.07 > circle.07 | 반지름과 접선의 수직 관계를 이용한다.
circle.05,circle.02 > circle.08 | 중심에서 접선까지 거리가 반지름과 같음을 이용한다.
circle.02,irrational.01 > circle.09 | 원의 방정식을 근호로 풀고 부호로 반원을 구분한다.
basic.eq.imag.03,basic.func.graph.01 > complex.basic.01 | 복소수의 두 성분을 평면의 좌표로 나타낸다.
complex.basic.01,circle.01 > complex.basic.02 | 원점으로부터의 거리로 절댓값을 구한다.
complex.basic.01,trig.def.02 > complex.basic.03 | 복소수의 방향을 각으로 읽는다.
basic.eq.imag.05 > complex.basic.04 | 켤레복소수의 연산 성질을 적용한다.
complex.basic.03,exp.func.01 > complex.basic.05 | 복소수의 크기·각을 복소지수 표현과 연결한다.
complex.basic.03,trig.def.03 > complex.to_polar.01 | 사분면을 확인하여 올바른 편각을 고른다.
complex.to_polar.01,complex.basic.02 > complex.to_polar.02 | 절댓값과 편각으로 극형식을 구성한다.
complex.to_polar.02,trig.def.02 > complex.to_rect.01 | 극형식의 크기와 삼각함수로 두 성분을 구한다.
complex.to_polar.02,trig.add.01 > complex.to_rect.02 | 곱·몫의 편각이 더해지거나 빼짐을 이용한다.
complex.to_rect.02 > complex.to_rect.03,complex.to_rect.04 | 극형식의 곱셈을 거듭제곱과 거듭제곱근에 적용한다.
complex.basic.03,trig.table.01 > complex.table.01 | 표로 특수각이 아닌 편각을 찾는다.
complex.to_rect.01,trig.table.01 > complex.table.02 | 표의 삼각함수 값으로 직교 성분을 계산한다.
trig.def.02 > integ-04.s1.01 | 거리와 각으로 평면의 점을 표현한다.
integ-04.s1.01,trig.def.02 > integ-04.s1.02 | 반지름과 각의 삼각함수로 좌표를 바꾼다.
integ-04.s1.02 > integ-04.s1.03,integ-04.s1.04,integ-04.s1.05 | 좌표변환식과 각의 주기를 이용해 같은 점과 곡선을 표현한다.
integ-04.s1.02,circle.02,linear.05 > integ-04.s2.01 | 원과 직선의 식을 극좌표로 바꾸어 그린다.
integ-04.s1.02,trig.graph.01 > integ-04.s2.02,integ-04.s2.03,integ-04.s2.04 | 각에 따른 반지름의 변화를 좌표로 그린다.
integ-04.s1.05 > integ-04.s2.05 | 같은 점을 나타내는 극좌표 표현으로 대칭을 확인한다.
integ-04.s1.05,basic.func.eq.02 > integ-04.s2.06 | 극좌표 표현의 중복을 고려하여 두 곡선의 공통점을 찾는다.
`;

export const advancedPrerequisiteRules=String.raw`
basic.func.graph.05 > lim.def.01 | 그래프에서 접근 방향에 따른 함숫값을 읽는다.
lim.def.01 > lim.def.02,lim.def.04,lim.def.07 | 한쪽 극한을 비교하고 발산 또는 구간 경계를 판단한다.
lim.def.02 > lim.def.03,lim.def.05,lim.def.06 | 극한의 존재 조건을 확인하며 성질과 정리를 적용한다.
lim.def.01,basic.func.comp.01 > lim.def.08 | 합성함수 안쪽 출력의 접근 방향을 추적한다.
lim.def.03,basic.frac.01 > lim.calc.01 | 극한의 성질을 쓰기 전에 인수분해와 약분으로 부정형을 해소한다.
lim.def.03,basic.root.08 > lim.calc.02 | 유리화하여 극한을 계산할 수 있는 형태로 바꾼다.
lim.def.03,basic.frac.02 > lim.calc.03 | 통분하여 무한대의 차를 정리한다.
lim.def.03,basic.exp.02 > lim.calc.04,lim.calc.05 | 최고차항으로 나누고 부호를 추적한다.
lim.calc.04 > lim.calc.06 | 무한대에서 함수가 접근하는 상수를 읽는다.
trig.radian.01,lim.def.03 > lim.trig.01 | 라디안 단위의 기본 삼각극한을 적용한다.
lim.trig.01,trig.def.05 > lim.trig.02,lim.trig.03 | 탄젠트와 코사인 식을 사인의 기본 극한으로 바꾼다.
lim.trig.01 > lim.trig.04 | 접근점을 바꾸는 치환으로 기본 극한을 적용한다.
lim.trig.01,inv.trig.02 > lim.trig.05 | 역삼각함수의 주값과 치환으로 삼각극한을 적용한다.
exp.law.03,lim.def.03 > lim.e.01 | 지수식의 극한으로 상수 e를 정의한다.
lim.e.01 > lim.e.02,lim.e.03 | e의 정의에서 유도되는 기본 지수극한을 사용한다.
lim.e.03,log.func.01 > lim.e.04 | 지수·로그의 역관계로 로그극한을 해석한다.
lim.e.02,log.prop.02 > lim.e.05 | 거듭제곱 부정형을 로그와 기본 극한으로 바꾼다.
lim.def.02,basic.func.def.03 > lim.cont.01 | 극한값과 실제 함숫값을 비교한다.
lim.cont.01 > lim.cont.02,lim.cont.03,lim.cont.04,lim.cont.05 | 연속 조건을 판별하고 연속함수 정리의 가정을 확인한다.
linear.02,basic.func.def.03 > der.def.01 | 두 입력에서의 함수값 차이를 입력 차이로 나눈다.
der.def.01,lim.def.03 > der.def.02 | 평균변화율의 극한으로 미분계수를 계산한다.
der.def.02,linear.01 > der.def.03 | 미분계수를 접선의 기울기로 해석한다.
der.def.02 > der.def.04,der.def.05,der.def.07 | 미분계수의 정의를 일반 입력이나 한쪽 극한에 적용한다.
der.def.05,lim.cont.01 > der.def.06 | 미분가능 조건과 연속 조건을 구별한다.
der.def.04 > der.rules.01,der.rules.02,der.rules.03,der.rules.04 | 도함수의 의미를 바탕으로 기본 미분법을 적용한다.
der.rules.01,basic.func.comp.02 > der.rules.05 | 안쪽과 바깥 함수를 구분하여 연쇄법칙을 적용한다.
der.rules.05 > der.rules.06 | 여러 겹의 합성에 연쇄법칙을 반복한다.
der.def.04,trig.def.02 > diff-03.s2.01 | 삼각함수의 의미와 도함수를 연결한다.
der.def.04,exp.func.01 > diff-03.s2.02 | 지수함수의 도함수를 구한다.
der.def.04,log.def.01 > diff-03.s2.03 | 로그함수의 도함수를 구한다.
der.rules.05,inv.trig.02 > diff-03.s2.04 | 역삼각함수의 정의역을 고려해 미분한다.
der.rules.05,diff-01.s2.01 > diff-03.s2.05 | 지수 표현과 연쇄법칙으로 쌍곡선함수를 미분한다.
der.rules.05 > diff-03.s2.06 | 종속변수도 함수로 보고 양변을 미분한다.
diff-03.s2.06,basic.func.comp.04 > diff-03.s2.07 | 역함수의 관계식을 음함수 미분한다.
der.rules.05 > diff-03.s2.08 | 매개변수에 대한 두 도함수의 비를 구한다.
diff-03.s2.03,log.prop.02 > diff-03.s2.09 | 로그로 지수를 내린 뒤 양변을 미분한다.
diff-03.s2.08,integ-04.s1.02 > diff-03.s2.10 | 극좌표를 매개변수식으로 바꾸어 접선 기울기를 구한다.
der.def.04 > diff-03.s3.01,diff-03.s3.04 | 도함수를 다시 미분하거나 반복 규칙을 찾는다.
diff-03.s2.06,diff-03.s3.01 > diff-03.s3.02 | 음함수의 일계 미분식을 다시 미분한다.
diff-03.s2.08,diff-03.s3.01 > diff-03.s3.03 | 매개변수에 대한 미분을 반복한다.
diff-03.s2.07,diff-03.s3.01 > diff-03.s3.05 | 역함수 미분식을 다시 미분한다.
der.tangent.01 > diff-03.s4.01 | 접선의 영점으로 뉴턴 반복식을 만든다.
diff-03.s4.01,basic.expr.05 > diff-03.s4.02 | 반복식에 값을 대입하여 근을 갱신한다.
der.rules.03,diff-03.s3.04 > diff-03.s4.03 | 곱의 미분법을 고계 도함수로 확장한다.
der.def.03,linear.05 > der.tangent.01 | 도함수로 기울기를 구한 뒤 점을 지나는 직선을 세운다.
der.tangent.01 > der.tangent.02,der.tangent.03,der.tangent.06 | 미지의 접점을 두고 접선 조건을 식으로 푼다.
der.tangent.01,linear.07 > der.tangent.04 | 접선과 수직인 직선의 기울기를 사용한다.
diff-03.s2.06,diff-03.s2.08,linear.05 > der.tangent.05 | 주어진 곡선 표현에 맞는 미분법으로 접선을 세운다.
der.tangent.01,trig.add.02 > der.tangent.07 | 교점에서 접선 사이의 각을 계산한다.
lim.def.03,der.def.04 > der.lhopital.01 | 극한의 꼴과 미분 조건을 확인한다.
der.lhopital.01 > der.lhopital.02 | 정리의 가정이 맞는 분수 극한을 미분해 계산한다.
der.lhopital.02,basic.frac.02 > der.lhopital.03,der.lhopital.04 | 곱과 차를 로피탈 정리를 적용할 분수로 바꾼다.
der.lhopital.02,log.prop.02 > der.lhopital.05 | 거듭제곱 부정형에 로그를 취해 계산한다.
diff-03.s3.04 > der.taylor.01,der.taylor.04 | 한 점의 고계 미분계수로 다항식 또는 급수의 계수를 정한다.
der.taylor.01 > der.taylor.02,der.taylor.05 | 매클로린 계수와 고계 미분계수의 관계를 이용한다.
der.taylor.02,basic.func.comp.02 > der.taylor.03 | 알려진 전개식에 대입하거나 곱한다.
der.taylor.02,lim.def.03 > der.taylor.06 | 낮은 차수의 항을 비교하여 극한을 계산한다.
lim.cont.01,der.def.05 > diff-04.s2.01,diff-04.s2.02,diff-04.s2.04 | 연속성과 미분가능성을 확인하여 평균값 정리류를 적용한다.
diff-04.s2.02,basic.ineq.02 > diff-04.s2.03 | 평균변화율과 도함수의 범위로 부등식을 보인다.
der.def.03 > diff-04.s5.01,diff-04.s5.02 | 접선의 변화량으로 원함수의 변화를 근사한다.
der.taylor.01 > diff-04.s5.03,diff-04.s5.04 | 테일러 다항식과 남은 항으로 근삿값 및 오차를 구한다.
der.def.04 > der.graph.01,der.graph.02 | 도함수의 부호와 영점을 조사한다.
der.graph.01,der.graph.02 > der.graph.03 | 임계점 양쪽에서 도함수의 부호 변화를 읽는다.
der.graph.02,diff-03.s3.01 > der.graph.04,der.graph.05,der.graph.06 | 이계 도함수로 극값과 오목·볼록의 변화를 판단한다.
lim.def.04,lim.calc.06 > der.graph.07 | 유한점과 무한대의 극한으로 점근선을 찾는다.
der.graph.03,der.graph.05,der.graph.07 > der.graph.08 | 증감·오목성과 점근선을 함께 사용해 개형을 그린다.
der.graph.03,lim.cont.05 > der.extrema.01 | 극값 후보와 끝점의 값을 비교한다.
der.extrema.01,basic.expr.01 > der.extrema.02 | 상황을 함수로 모델링하고 허용 구간에서 최적화한다.
der.graph.08,basic.func.eq.01 > der.extrema.03 | 그래프와 축의 교점 수를 해석한다.
der.graph.01,basic.ineq.01 > der.extrema.04 | 도함수의 부호로 두 함수의 대소를 비교한다.
der.def.04,diff-03.s3.01 > der.rate.01 | 위치를 한 번과 두 번 미분하여 속도·가속도를 구한다.
der.rate.01 > der.rate.02 | 속도의 부호가 바뀌는 시각을 찾는다.
basic.expr.01,der.rules.05 > der.rate.03 | 관련된 양의 관계식을 시간에 대해 미분한다.
der.rate.03 > der.rate.04 | 미분한 변화율 관계식에 조건을 대입한다.
diff-03.s3.01 > der.rate.05 | 일계·이계 도함수로 곡률을 계산한다.
der.def.04 > int.indef.01 | 도함수가 주어진 함수를 역으로 찾는 의미를 이해한다.
int.indef.01,der.rules.01 > int.indef.02 | 거듭제곱 미분법을 역으로 적용한다.
int.indef.01,diff-03.s2.02,diff-03.s2.03 > int.indef.03 | 지수와 로그의 미분 공식을 역으로 적용한다.
int.indef.01,diff-03.s2.01 > int.indef.04 | 삼각함수의 미분 공식을 역으로 적용한다.
int.indef.01,diff-03.s2.04 > int.indef.05 | 역삼각함수의 도함수 꼴을 인식한다.
int.indef.02,basic.frac.02 > int.indef.06 | 식을 정리해 기본 적분 꼴로 나눈다.
int.indef.01,basic.expr.05 > int.indef.07 | 적분 후 초기값을 대입해 적분상수를 정한다.
int.indef.01,der.rules.05 > integ-01.s2.01 | 연쇄법칙의 역관계로 변수와 미분요소를 함께 치환한다.
integ-01.s2.01,int.indef.03 > integ-01.s2.02 | 로그의 도함수 형태로 치환한다.
integ-01.s2.01 > integ-01.s2.03,integ-01.s2.05 | 일차식을 치환하거나 치환 변수를 원래 변수로 복원한다.
integ-01.s2.01,trig.def.05,trig.def.07 > integ-01.s2.04 | 삼각항등식으로 근호가 단순해지는 치환을 고른다.
int.indef.01,der.rules.03 > integ-01.s3.01 | 곱의 미분법을 역으로 사용하기 위한 두 함수를 정한다.
integ-01.s3.01,int.indef.03,int.indef.04 > integ-01.s3.02 | 다항식과 기본함수의 곱에 부분적분을 적용한다.
integ-01.s3.01,diff-03.s2.03,diff-03.s2.04 > integ-01.s3.03 | 로그·역삼각함수를 미분할 함수로 선택한다.
integ-01.s3.01 > integ-01.s3.04,integ-01.s3.05,integ-01.s3.06 | 부분적분을 반복하거나 같은 적분을 한쪽으로 모은다.
basic.frac.03,int.indef.01 > integ-01.s4.01 | 분자의 차수를 낮춘 뒤 항별로 적분한다.
basic.frac.04,int.indef.03 > integ-01.s4.02 | 부분분수의 각 항을 기본 적분으로 계산한다.
basic.poly.factor.01,int.indef.05 > integ-01.s4.03 | 완전제곱식으로 역삼각함수의 기본 적분 꼴을 만든다.
integ-01.s2.01,basic.root.01 > integ-01.s4.04 | 근호 전체를 새 변수로 놓고 미분요소를 바꾼다.
integ-01.s2.01,trig.def.05,int.indef.04 > integ-01.s5.01 | 홀수차 항을 분리하고 삼각항등식으로 치환한다.
integ-01.s2.01,trig.def.07 > integ-01.s5.02 | 탄젠트·시컨트 항등식으로 치환적분 꼴을 만든다.
trig.add.04,int.indef.04 > integ-01.s5.03 | 반각공식으로 차수를 낮춘 뒤 적분한다.
trig.add.05,int.indef.04 > integ-01.s5.04 | 삼각함수의 곱을 합으로 바꾸어 적분한다.
integ-01.s2.01,trig.add.04 > integ-01.s5.05 | 반각 치환으로 삼각 유리식을 유리함수로 바꾼다.
diff-01.s2.01,int.indef.03 > integ-01.s5.06 | 쌍곡선함수의 지수 표현을 적분한다.
integ-01.s3.01 > integ-01.s5.07 | 부분적분 결과에서 차수가 줄어드는 점화식을 만든다.
lim.def.03,seq.sigma.01 > int.def.01 | 분할한 넓이의 합을 극한으로 나타낸다.
int.def.01 > int.def.02 | 리만 합의 극한으로 정적분을 정의한다.
int.def.02,int.indef.01 > int.def.03 | 원시함수의 끝값 차이로 정적분을 계산한다.
int.def.02 > int.def.04,int.def.05 | 적분의 방향·가법성과 함수값의 범위를 사용한다.
int.def.03,int.def.04,basic.abs.03 > int.calc.basic.01 | 절댓값 내부의 부호에 따라 적분 구간을 나눈다.
int.def.03,int.def.04 > int.calc.basic.02 | 식이 달라지는 경계에서 적분을 나눈다.
int.def.03,basic.func.move.05 > int.calc.basic.03 | 함수의 대칭성으로 정적분을 줄인다.
int.def.03,trig.graph.03 > int.calc.basic.04 | 주기를 기준으로 적분 구간을 분해한다.
integ-01.s2.01,basic.expr.05 > int.calc.sub.01 | 새 변수에 적분 경계를 대입한다.
int.calc.sub.01,int.def.03 > int.calc.sub.02 | 치환된 구간에서 원시함수의 끝값을 계산한다.
int.calc.sub.02,integ-01.s2.04 > int.calc.sub.03 | 삼각치환과 적분 경계 변환을 함께 수행한다.
int.calc.sub.02 > int.calc.sub.04 | 구간의 반사 치환으로 같은 정적분을 비교한다.
integ-01.s3.01,int.def.03 > int.calc.parts.01 | 부분적분식에 적분 경계를 적용한다.
int.calc.parts.01,integ-01.s3.04 > int.calc.parts.02 | 반복 부분적분 후 경계값을 계산한다.
integ-01.s4.02,int.def.03 > int.calc.frac.01 | 부분분수 적분의 원시함수에 경계를 대입한다.
log.prop.01 > int.calc.frac.02 | 로그 차이를 하나의 로그로 정리한다.
integ-01.s5.01,int.def.03 > int.calc.trig.01 | 삼각함수 거듭제곱의 원시함수와 경계값을 구한다.
trig.add.05,int.def.03 > int.calc.trig.02 | 곱을 합으로 바꾸고 주기 구간에서 적분한다.
int.calc.sub.02,trig.prop.03 > int.calc.trig.03 | 여각 치환으로 두 정적분을 연결한다.
int.def.03 > int.func.01 | 미적분의 기본정리로 적분 상한에 대한 도함수를 구한다.
int.func.01,der.rules.05 > int.func.02 | 두 경계함수에 연쇄법칙을 적용한다.
int.func.01,basic.equality.06 > int.func.03 | 적분식을 미분한 뒤 미지의 함수를 구한다.
int.func.01,der.def.07 > int.func.04 | 적분함수의 미분계수로 극한을 계산한다.
int.def.02,seq.sigma.01 > int.func.05 | 급수의 합을 리만 합 형태로 해석한다.
int.area.02,basic.func.comp.04 > integ-02.s2.01 | 원함수와 역함수 사이의 넓이 관계를 사용한다.
int.calc.trig.01,integ-01.s5.07 > integ-02.s2.02 | 거듭제곱 적분의 점화 관계를 이용한다.
int.def.05,seq.sigma.01 > integ-02.s3.01 | 직사각형 합과 곡선 아래 넓이를 비교한다.
int.def.03 > integ-02.s3.02 | 적분을 구간 길이로 나누어 평균값을 구한다.
int.def.02 > integ-02.s4.01,integ-02.s4.02,integ-02.s4.04 | 분할 영역의 넓이를 근사식으로 더한다.
diff-03.s3.04,integ-02.s4.01,integ-02.s4.02 > integ-02.s4.03 | 도함수의 범위와 수치적분의 오차식을 적용한다.
int.def.03,lim.def.03 > integ-03.s1.01,integ-03.s1.02 | 정적분 구간의 경계를 극한으로 보낸다.
basic.func.def.04 > integ-03.s1.03 | 피적분함수가 정의되지 않는 내부점을 찾아 구간을 분리한다.
integ-03.s1.01,integ-03.s1.02,int.indef.02 > integ-03.s1.04 | 거듭제곱 적분의 경계극한으로 수렴 범위를 판단한다.
integ-03.s1.01,int.def.05 > integ-03.s2.01,integ-03.s2.02 | 알려진 적분과 크기 또는 극한비를 비교한다.
integ-03.s1.04,integ-03.s2.01 > integ-03.s2.03 | 비교 기준의 지수 수렴 조건을 적용한다.
integ-03.s1.01 > integ-03.s3.01 | 감마함수를 무한구간의 이상적분으로 읽는다.
integ-03.s3.01 > integ-03.s3.02,integ-03.s3.03 | 감마함수의 점화식과 기준값을 적용한다.
integ-03.s3.01,integ-01.s2.01 > integ-03.s3.04 | 치환으로 감마함수의 정의 적분 꼴을 만든다.
integ-03.s3.02 > integ-03.s3.05 | 베타·감마 관계식에 감마값을 대입한다.
int.def.03,int.calc.basic.01 > int.area.01 | 부호를 나누어 곡선과 축 사이의 넓이를 적분한다.
int.area.01,basic.func.eq.02 > int.area.02 | 교점과 위아래 함수를 구분하여 넓이를 적분한다.
int.area.02 > int.area.03 | 좌우 함수를 구분해 y를 적분 변수로 사용한다.
int.calc.sub.02,diff-03.s2.08 > int.area.04 | 매개변수에 맞게 면적의 미분요소를 바꾼다.
integ-04.s1.01,int.def.03 > int.area.05 | 부채꼴 넓이 요소를 각에 대해 적분한다.
int.area.05,integ-04.s2.06 > int.area.06 | 두 극곡선의 교점과 바깥·안쪽 반지름을 구한다.
int.def.03 > int.volume.01 | 단면 넓이의 누적을 적분으로 계산한다.
int.volume.01 > int.volume.02,int.volume.03,int.volume.04 | 회전체에 맞는 단면 또는 원통껍질의 요소를 구성한다.
int.volume.02,int.volume.03 > int.volume.05 | 회전축까지의 거리를 반지름으로 정한다.
int.volume.01 > int.volume.06 | 부피를 면적과 무게중심의 이동거리로 해석한다.
int.def.03,der.def.04 > int.length.01 | 도함수로 곡선의 길이 요소를 구해 적분한다.
int.length.01,diff-03.s2.08 > int.length.02 | 매개변수의 도함수로 길이 요소를 구성한다.
int.length.02,integ-04.s1.02 > int.length.03 | 극좌표를 매개변수식으로 바꾸어 길이를 구한다.
int.length.01 > integ-06.s2.01,integ-06.s2.02 | 길이 요소에 회전 반지름과 원주 계수를 곱한다.
int.length.02,int.length.03 > integ-06.s2.03 | 곡선 표현에 맞는 길이 요소로 회전면 넓이를 구한다.
int.length.01 > integ-06.s2.04 | 곡선 길이와 무게중심 이동거리로 회전면 넓이를 계산한다.
int.def.03,der.rate.01 > integ-06.s3.01 | 속도와 위치의 미분 관계를 역으로 적분한다.
integ-06.s3.01,basic.abs.03 > integ-06.s3.02 | 속도의 절댓값을 적분하여 이동거리를 구한다.
int.indef.07,der.rate.01 > integ-06.s3.03 | 가속도를 적분하고 초기조건으로 상수를 정한다.
int.area.01,int.volume.01,int.length.01,integ-06.s2.01 > integ-06.s4.01 | 구하려는 양에 따라 적분 요소를 구별한다.
integ-04.s1.02,diff-03.s2.08 > integ-06.s4.02 | 좌표 표현에 따른 변수와 미분요소를 변환한다.
lim.def.03 > multi-07.s1.01 | 수열의 항을 극한 과정으로 읽는다.
multi-07.s1.01,seq.sigma.01 > multi-07.s1.02 | 부분합의 극한으로 무한급수를 정의한다.
multi-07.s1.02,seq.basic.04 > multi-07.s1.03 | 등비수열의 부분합에서 극한을 취한다.
multi-07.s1.02,seq.sigma.04 > multi-07.s1.04 | 상쇄되는 부분합의 극한을 구한다.
multi-07.s1.02 > multi-07.s1.05 | 수렴하는 부분합의 연속한 차이를 일반항과 연결한다.
integ-03.s1.01,multi-07.s1.02 > multi-07.s2.01 | 양항급수를 이상적분과 비교한다.
multi-07.s2.01,integ-03.s1.04 > multi-07.s2.02 | 거듭제곱 적분의 수렴 조건을 급수에 적용한다.
multi-07.s1.02,lim.def.03 > multi-07.s2.03,multi-07.s2.04 | 항의 비 또는 거듭제곱근의 극한으로 수렴을 판정한다.
multi-07.s2.01,multi-07.s2.03,multi-07.s2.04 > multi-07.s2.05 | 급수의 항 형태와 각 판정법의 가정을 비교한다.
multi-07.s2.01 > multi-07.s2.06 | 남은 급수의 합을 적분으로 위에서 제한한다.
multi-07.s1.02 > multi-07.s3.01,multi-07.s3.02 | 양항급수의 항 크기 또는 극한비로 비교한다.
multi-07.s2.02,multi-07.s1.03 > multi-07.s3.03 | 수렴성이 알려진 p급수와 등비급수를 비교 기준으로 선택한다.
multi-07.s1.01 > multi-07.s4.01 | 항의 감소와 0으로의 수렴을 확인한다.
multi-07.s4.01,multi-07.s3.01 > multi-07.s4.02 | 절댓값 급수와 원래 급수의 수렴을 구별한다.
multi-07.s4.01 > multi-07.s4.03 | 교대급수의 다음 항으로 오차를 제한한다.
multi-07.s2.03 > multi-08.s1.01 | 비율 판정법으로 변수의 수렴 범위를 구한다.
multi-08.s1.01,multi-07.s4.01 > multi-08.s1.02 | 수렴 반지름의 두 끝점을 별도로 조사한다.
multi-08.s1.01,der.rules.01,int.indef.02 > multi-08.s1.03 | 수렴 구간 안에서 각 거듭제곱 항을 미분·적분한다.
multi-07.s1.03,basic.func.comp.02 > multi-08.s1.04 | 기하급수식에 함수를 대입한다.
der.taylor.02 > multi-08.s2.01 | 알려진 급수에 값을 대입한다.
multi-08.s1.03 > multi-08.s2.02 | 항별 연산으로 합을 알 수 있는 급수로 변형한다.
multi-08.s1.03,int.def.03 > multi-08.s2.03 | 멱급수를 적분한 뒤 유한합으로 근사한다.
la.matrix.01 > la.matrix.02,la.matrix.03,la.matrix.05,la.matrix.07,linalg-01.s2.01 | 행과 열 및 성분의 위치를 읽어 행렬 연산과 형태를 구분한다.
la.matrix.03 > la.matrix.04,la.matrix.06,la.matrix.08 | 행렬곱의 정의로 순서와 반복 곱 또는 반례를 계산한다.
la.matrix.05 > linalg-01.s2.02 | 전치행렬과 원행렬을 비교한다.
la.matrix.02,la.matrix.05 > linalg-01.s2.03 | 행렬과 전치행렬의 합·차를 사용한다.
la.matrix.03,la.matrix.05 > linalg-01.s2.04 | 전치와 곱으로 직교 조건을 검사한다.
basic.eq.imag.05,la.matrix.05,la.matrix.03 > linalg-01.s2.05 | 켤레전치와 행렬곱으로 복소 행렬의 조건을 검사한다.
la.matrix.01 > linalg-01.s3.01 | 정사각행렬의 성분으로 작은 행렬식을 계산한다.
linalg-02.s1.01 > linalg-01.s3.02 | 소행렬식과 부호를 이용해 여인수 전개한다.
linalg-03.s1.01 > linalg-01.s3.03 | 기본 행 연산이 행렬식에 미치는 변화를 추적한다.
linalg-01.s3.03,linalg-03.s1.02 > linalg-01.s3.04 | 삼각화 과정의 계수를 반영해 행렬식을 계산한다.
linalg-01.s3.01,la.matrix.03 > linalg-01.s3.05 | 행렬 연산에 따른 행렬식의 성질을 적용한다.
linalg-01.s3.01 > linalg-01.s3.06,linalg-01.s3.07 | 행렬식의 영 조건과 블록 삼각구조를 이용한다.
linalg-01.s3.01 > linalg-02.s1.01 | 행과 열을 지운 작은 행렬식과 여인수 부호를 계산한다.
linalg-02.s1.01,la.matrix.05 > linalg-02.s1.02 | 여인수 행렬을 전치한다.
linalg-02.s1.02,la.matrix.03 > linalg-02.s1.03 | 수반행렬과 원행렬의 곱을 해석한다.
linalg-02.s1.03,linalg-01.s3.05 > linalg-02.s1.04 | 행렬식의 곱 성질을 수반행렬 항등식에 적용한다.
linalg-01.s3.06 > linalg-02.s2.01 | 행렬식의 비영 조건으로 역행렬 존재를 판단한다.
linalg-01.s3.01,la.matrix.02 > linalg-02.s2.02 | 이차 행렬식과 성분 공식으로 역행렬을 계산한다.
linalg-02.s1.02,linalg-02.s2.01 > linalg-02.s2.03 | 수반행렬을 행렬식으로 나눈다.
linalg-03.s1.03 > linalg-02.s2.04 | 첨가한 단위행렬에 같은 행 연산을 수행한다.
la.matrix.03,la.matrix.05 > linalg-02.s2.05 | 곱과 전치에 대한 역행렬 항등식을 적용한다.
la.matrix.03,linalg-02.s2.01 > linalg-02.s2.06 | 역행렬을 올바른 쪽에서 곱하여 미지행렬을 고립시킨다.
la.matrix.02 > linalg-03.s1.01 | 행 단위의 실수배와 덧셈을 수행한다.
linalg-03.s1.01 > linalg-03.s1.02 | 기본 행 연산으로 피벗 아래를 소거한다.
linalg-03.s1.02 > linalg-03.s1.03,linalg-03.s1.04 | 사다리꼴을 더 줄이거나 피벗 수를 센다.
linalg-03.s1.01,la.matrix.03 > linalg-03.s1.05 | 행 연산을 단위행렬에 적용해 곱셈으로 나타낸다.
la.matrix.01,basic.equality.01 > linalg-03.s2.01 | 방정식의 계수와 상수항을 행렬에 옮긴다.
linalg-03.s2.01,linalg-03.s1.02 > linalg-03.s2.02 | 첨가행렬을 소거하여 연립방정식을 푼다.
linalg-03.s1.04,linalg-03.s2.01 > linalg-03.s2.03 | 계수행렬과 첨가행렬의 계수를 비교한다.
linalg-03.s2.02 > linalg-03.s2.04 | 피벗이 없는 변수를 자유변수로 두고 해를 나타낸다.
linalg-03.s2.03 > linalg-03.s2.05,linalg-03.s2.07 | 계수와 미지수 수로 해의 종류를 판별한다.
linalg-01.s3.01,linalg-03.s2.01 > linalg-03.s2.06 | 계수를 바꾼 행렬식의 비로 해를 계산한다.
la.vector.01 > la.vector.04,la.vector.05 | 성분별 차이와 실수배로 두 점의 벡터와 평행성을 판단한다.
la.vector.02 > la.vector.03,la.vector.06 | 벡터를 크기로 나누어 단위벡터와 방향코사인을 구한다.
la.vector.01 > linalg-04.s2.01 | 벡터 성분의 곱을 더해 내적을 계산한다.
linalg-04.s2.01,la.vector.02 > linalg-04.s2.02,linalg-04.s2.03,linalg-04.s2.04,linalg-04.s2.05 | 내적과 벡터 크기로 각·직교·사영 및 부등식을 다룬다.
la.vector.01,linalg-01.s3.01 > linalg-04.s3.01 | 성분을 행렬식 꼴로 계산하여 외적을 구한다.
linalg-04.s3.01 > linalg-04.s3.02,linalg-04.s3.03 | 외적의 방향과 크기를 수직벡터와 넓이로 해석한다.
linalg-04.s3.01,linalg-04.s2.01 > linalg-04.s3.04,linalg-04.s3.05,linalg-04.s3.06 | 외적과 내적을 결합해 삼중곱을 계산한다.
la.vector.01 > linalg-05.s1.01 | 방향벡터의 실수배를 기준점에 더한다.
linalg-05.s1.01,la.vector.04 > linalg-05.s1.02 | 두 점의 차이를 방향벡터로 사용한다.
linalg-05.s1.01,basic.equality.06 > linalg-05.s1.03 | 매개변수를 소거하여 대칭형으로 바꾼다.
linalg-04.s2.03 > linalg-05.s1.04 | 법선과 평면 위 방향벡터의 내적을 0으로 둔다.
linalg-04.s3.02,linalg-05.s1.04 > linalg-05.s1.05 | 두 방향벡터의 외적으로 법선을 구한다.
linalg-05.s1.04,linalg-03.s2.02 > linalg-05.s1.06 | 두 평면의 방정식을 연립해 교선을 구한다.
linalg-05.s1.01,linalg-03.s2.02 > linalg-05.s2.01 | 두 직선의 매개변수식을 연립하고 방향을 비교한다.
linalg-05.s1.01,linalg-05.s1.04 > linalg-05.s2.02 | 직선식을 평면의 식에 대입한다.
linalg-05.s1.04,linalg-04.s2.04 > linalg-05.s2.03 | 법선 방향 사영의 크기로 거리를 구한다.
linalg-05.s1.01,linalg-04.s3.03 > linalg-05.s2.04 | 외적의 넓이를 밑변 길이로 나눈다.
linalg-04.s3.02,linalg-04.s2.04 > linalg-05.s2.05 | 두 직선에 수직인 방향으로 차이벡터를 사영한다.
linalg-05.s2.03 > linalg-05.s2.06,linalg-05.s2.07 | 법선 방향 거리와 수선의 발을 사용한다.
linalg-04.s2.02,linalg-05.s1.01 > linalg-05.s3.01 | 두 방향벡터의 각을 구한다.
linalg-04.s2.02,linalg-05.s1.04 > linalg-05.s3.02,linalg-05.s3.03 | 법선과 방향벡터의 각을 이용한다.
la.vector.01 > linalg-06.s1.01,linalg-06.s1.02 | 덧셈과 실수배에 대한 닫힘 및 일차결합을 다룬다.
linalg-06.s1.02,linalg-03.s2.04 > linalg-06.s1.03 | 영벡터를 만드는 계수의 해로 일차독립성을 판단한다.
linalg-01.s3.01,diff-03.s3.01 > linalg-06.s1.04 | 함수와 도함수의 행렬식을 계산한다.
linalg-06.s1.02 > linalg-06.s2.01 | 주어진 벡터들의 일차결합으로 공간을 생성하는지 확인한다.
linalg-06.s2.01,linalg-06.s1.03 > linalg-06.s2.02 | 생성성과 일차독립성을 함께 검사한다.
linalg-06.s2.02,linalg-03.s1.04 > linalg-06.s2.03 | 독립인 벡터를 골라 기저와 그 개수를 구한다.
linalg-06.s2.02,linalg-03.s2.02 > linalg-06.s2.04 | 기저의 일차결합 계수를 연립방정식으로 구한다.
linalg-06.s2.03 > linalg-06.s2.05 | 부분공간의 차원 관계를 적용한다.
linalg-03.s1.02,linalg-06.s2.02 > linalg-06.s3.01,linalg-06.s3.02 | 피벗 구조에서 독립인 행이나 열을 선택한다.
linalg-03.s2.04,linalg-06.s2.02 > linalg-06.s3.03 | 제차계 일반해의 독립 방향을 기저로 잡는다.
linalg-06.s3.03,linalg-03.s1.04 > linalg-06.s3.04 | 계수와 자유변수 수의 합을 이용한다.
linalg-04.s2.03,linalg-06.s3.03 > linalg-06.s3.05 | 모든 벡터와 내적이 0인 제차계를 푼다.
linalg-03.s1.04,la.matrix.03 > linalg-06.s3.06 | 행렬 연산과 계수의 범위를 연결한다.
linalg-01.s3.02,basic.eq.disc.01 > linalg-07.s1.01 | 특성행렬의 행렬식을 0으로 놓고 고윳값을 구한다.
linalg-07.s1.01,linalg-03.s2.04 > linalg-07.s1.02 | 각 고윳값에서 제차계를 풀어 고유공간을 구한다.
linalg-07.s1.02,linalg-06.s2.03 > linalg-07.s1.03 | 근의 중복도와 고유공간의 차원을 구별한다.
linalg-07.s1.01,la.matrix.07 > linalg-07.s1.04 | 특성다항식 계수를 대각합과 행렬식으로 읽는다.
linalg-07.s1.01,la.matrix.03 > linalg-07.s1.05,linalg-07.s1.06 | 고유방정식과 특성다항식을 행렬의 연산에 적용한다.
la.matrix.03,linalg-02.s2.01 > linalg-07.s2.01 | 닮음 변환과 그 불변량을 해석한다.
linalg-07.s1.02,linalg-06.s2.02 > linalg-07.s2.02,linalg-07.s2.03 | 고유벡터가 기저를 이루는지 확인하여 대각화한다.
linalg-07.s2.03,la.matrix.06 > linalg-07.s2.04 | 대각행렬의 거듭제곱으로 계산을 바꾼다.
linalg-07.s2.03,exp.func.01 > linalg-07.s2.05 | 대각 성분에 지수함수를 적용한다.
linalg-07.s1.01,linalg-01.s2.04 > linalg-07.s3.01 | 직교 조건을 고유방정식과 결합한다.
linalg-07.s1.05 > linalg-07.s3.02,linalg-07.s3.03 | 멱등·멱영 조건을 고윳값의 다항식 조건으로 바꾼다.
linalg-07.s1.02,linalg-04.s2.03 > linalg-07.s3.04 | 대칭성에 따른 고유벡터의 직교성을 이용한다.
linalg-04.s2.04,la.vector.03,linalg-06.s2.02 > linalg-07.s4.01 | 사영 성분을 빼고 정규화하여 직교기저를 만든다.
linalg-07.s3.04,linalg-07.s4.01,linalg-07.s2.03 > linalg-07.s4.02 | 고유공간의 정규직교기저로 대각화한다.
linalg-07.s4.02 > linalg-07.s4.03 | 직교 대각화를 고유공간 사영들의 합으로 나타낸다.
la.vector.01 > linalg-08.s1.01 | 덧셈과 실수배가 사상 아래에서 보존되는지 검사한다.
linalg-08.s1.01,la.matrix.03 > linalg-08.s1.02 | 기저벡터의 상을 열벡터로 모은다.
linalg-08.s1.02,linalg-06.s2.04 > linalg-08.s1.03 | 임의 기저에서 상의 좌표를 구한다.
linalg-08.s1.02,linalg-06.s3.02,linalg-06.s3.03 > linalg-08.s1.04 | 표현행렬의 열공간과 영공간을 구한다.
linalg-08.s1.02,la.matrix.03 > linalg-08.s1.05 | 합성사상을 행렬곱으로 표현한다.
linalg-08.s1.04 > linalg-08.s2.01,linalg-08.s2.02 | 핵과 상의 차원으로 단사·전사와 계수를 판단한다.
linalg-08.s2.01,linalg-02.s2.01 > linalg-08.s2.03 | 가역성을 확인하여 역사상을 구한다.
linalg-08.s1.03,linalg-07.s1.02 > linalg-08.s2.04 | 표현행렬의 고유공간을 사상의 좌표로 해석한다.
linalg-08.s1.02,trig.def.02 > linalg-08.s3.01,linalg-08.s3.04 | 회전된 기저벡터의 성분으로 행렬을 만든다.
linalg-08.s1.02,linalg-04.s2.04 > linalg-08.s3.02,linalg-08.s3.03,linalg-08.s3.07 | 사영과 반사를 기저벡터의 상으로 표현한다.
linalg-01.s3.01,linalg-01.s2.04 > linalg-08.s3.05 | 직교변환의 행렬식 부호로 방향 보존을 구별한다.
linalg-07.s1.02,linalg-08.s3.04 > linalg-08.s3.06 | 회전축의 고유벡터와 회전행렬의 각을 구한다.
linalg-01.s3.01,linalg-08.s1.02 > linalg-08.s4.01,linalg-08.s4.02,linalg-08.s4.03 | 선형변환의 행렬식을 넓이·부피 배율로 해석한다.
linalg-01.s3.01,linalg-04.s2.01 > linalg-08.s4.04 | 내적으로 만든 그람 행렬의 행렬식을 이용한다.
linalg-06.s2.04 > linalg-08.s5.01,linalg-08.s5.02 | 새 기저의 좌표 표현으로 좌표를 변환한다.
linalg-08.s5.01,linalg-08.s1.03 > linalg-08.s5.03 | 입력과 출력 좌표계의 변환을 행렬에 적용한다.
linalg-04.s2.01 > linalg-09.s1.01,linalg-09.s1.02 | 내적의 대수적 성질과 기하적 해석을 사용한다.
linalg-09.s1.01,int.def.03 > linalg-09.s1.03 | 함수의 곱을 적분하는 내적을 계산한다.
linalg-07.s4.01,linalg-04.s2.04 > linalg-09.s1.04 | 정규직교기저의 각 방향으로 사영한다.
linalg-09.s1.04,linalg-08.s1.02 > linalg-09.s1.05 | 사영을 선형변환의 행렬로 나타낸다.
linalg-07.s4.01,la.matrix.03 > linalg-09.s1.06 | 직교화된 열벡터와 계수로 QR 인수를 만든다.
linalg-04.s3.03,linalg-04.s2.04 > linalg-09.s1.07 | 넓이벡터를 법선 방향에 사영한다.
la.matrix.05,la.matrix.03,linalg-04.s2.03 > linalg-09.s2.01 | 잔차가 열공간과 직교하도록 정규방정식을 세운다.
linalg-09.s2.01,linalg-03.s2.02 > linalg-09.s2.02 | 정규방정식을 풀어 최소제곱해를 구한다.
linalg-09.s2.02 > linalg-09.s2.03,linalg-09.s2.04 | 자료의 설계행렬과 잔차로 회귀직선 및 오차를 계산한다.
la.matrix.03,linalg-01.s2.02 > linalg-09.s3.01 | 이차식을 대칭행렬의 이차형식으로 나타낸다.
linalg-09.s3.01,linalg-07.s4.02 > linalg-09.s3.02 | 직교 좌표변환으로 교차항을 없앤다.
linalg-09.s3.01,linalg-07.s1.01 > linalg-09.s3.03,linalg-09.s3.04 | 고윳값의 부호와 범위로 정부호 및 최적값을 판단한다.
linalg-09.s3.02 > linalg-09.s3.05 | 교차항이 없는 표준형에서 곡선·곡면을 분류한다.
`;

export const higherPrerequisiteRules=String.raw`
basic.func.def.04 > multi-01.s1.01 | 두 변수에서도 식이 정의되는 조건을 조사한다.
multi-01.s1.01,basic.func.graph.01 > multi-01.s1.02 | 함수값을 고정한 관계식을 좌표에서 해석한다.
lim.def.02,multi-01.s1.01 > multi-01.s1.03 | 서로 다른 접근 경로에서 극한값을 비교한다.
lim.def.05,integ-04.s1.02 > multi-01.s1.04 | 극좌표 치환과 부등식으로 접근 방향에 무관한 극한을 보인다.
multi-01.s1.03,multi-01.s1.04,lim.cont.01 > multi-01.s1.05 | 다변수 극한값과 함숫값을 비교한다.
der.def.04,multi-01.s1.01 > multi-01.s2.01 | 다른 변수를 고정하고 한 변수에 대해 미분한다.
der.def.02,multi-01.s1.01 > multi-01.s2.02 | 한 좌표 방향의 차분비 극한을 계산한다.
multi-01.s2.01 > multi-01.s2.03,multi-01.s2.06 | 편미분을 반복하거나 전미분가능성의 조건과 비교한다.
multi-01.s2.03 > multi-01.s2.04,multi-01.s2.05 | 혼합 편도함수의 연속 조건과 이계 편미분의 합을 조사한다.
multi-01.s2.01,der.rules.05 > multi-01.s3.01,multi-01.s3.02 | 각 변수 경로의 미분 기여를 연쇄법칙으로 합한다.
multi-01.s2.01 > multi-01.s3.03 | 각 편도함수와 좌표 변화량의 곱을 더한다.
multi-01.s3.03 > multi-01.s3.04,multi-01.s3.06 | 전미분으로 함수값의 변화를 선형근사한다.
multi-01.s3.03,linalg-05.s1.04 > multi-01.s3.05 | 선형근사를 평면의 방정식으로 쓴다.
multi-01.s2.01,multi-01.s3.01 > multi-01.s3.07 | 스케일 변화에 연쇄법칙을 적용해 동차함수 관계를 구한다.
multi-01.s2.01,diff-03.s2.06 > multi-02.s1.01,multi-02.s1.02 | 관계식의 편미분으로 음함수의 도함수를 구한다.
multi-01.s2.01,linalg-01.s3.01,linalg-03.s2.02 > multi-02.s1.03 | 편미분 연립식을 야코비안 행렬식으로 푼다.
multi-01.s2.01,la.vector.01 > multi-02.s2.01 | 편도함수를 성분으로 모아 기울기벡터를 만든다.
multi-02.s2.01,la.vector.03,linalg-04.s2.01 > multi-02.s2.02 | 기울기벡터와 단위방향벡터의 내적을 구한다.
multi-02.s2.02,linalg-04.s2.05 > multi-02.s2.03 | 내적의 최대값과 등호 조건으로 가장 큰 변화 방향을 찾는다.
multi-02.s2.01,linalg-05.s1.04 > multi-02.s2.04 | 기울기벡터를 등위곡면의 법선으로 사용한다.
multi-02.s2.04,linalg-04.s3.02 > multi-02.s2.05 | 두 법선의 외적으로 교선의 접선 방향을 구한다.
lim.def.03,la.vector.01 > multi-03.s1.01 | 벡터함수의 각 성분에서 극한을 구한다.
la.vector.01,basic.func.def.03 > multi-03.s1.02 | 공간 좌표를 하나의 매개변수의 함수로 나타낸다.
multi-03.s1.06,la.vector.02 > multi-03.s1.03 | 위치벡터의 도함수와 크기로 운동량을 계산한다.
multi-03.s1.06,int.def.03,la.vector.02 > multi-03.s1.04 | 속력의 적분으로 공간곡선의 길이를 구한다.
multi-03.s1.04,basic.func.comp.06 > multi-03.s1.05 | 길이함수의 역관계로 매개변수를 바꾼다.
der.def.04,la.vector.01 > multi-03.s1.06 | 벡터함수의 성분을 각각 미분한다.
int.indef.01,la.vector.01 > multi-03.s1.07 | 벡터함수의 성분을 각각 적분한다.
multi-03.s1.06,linalg-05.s1.01 > multi-03.s2.01 | 도함수 벡터를 접선 방향으로 사용한다.
multi-03.s1.06,linalg-05.s1.04 > multi-03.s2.02 | 접선벡터를 법평면의 법선으로 사용한다.
multi-03.s1.06,la.vector.03 > multi-03.s3.01 | 속도벡터를 정규화한다.
multi-03.s3.01,linalg-04.s3.01 > multi-03.s3.02 | 단위접선의 변화와 외적으로 법선·종법선을 만든다.
multi-03.s3.01,multi-03.s1.04 > multi-03.s3.03 | 호의 길이에 대한 접선벡터 변화율을 구한다.
multi-03.s3.02,multi-03.s1.06 > multi-03.s3.04 | 종법선의 변화 또는 삼중곱으로 열률을 구한다.
multi-03.s3.02,linalg-05.s1.04 > multi-03.s3.05 | 종법선벡터를 법선으로 접촉평면을 세운다.
multi-03.s3.02,linalg-04.s2.04 > multi-03.s3.06 | 가속도를 접선·법선 방향으로 사영한다.
multi-03.s3.03,multi-03.s3.02 > multi-03.s3.07 | 곡률의 역수와 단위법선으로 곡률원을 정한다.
multi-01.s2.01,linalg-03.s2.02 > multi-04.s1.01 | 편도함수를 0으로 놓은 연립식을 푼다.
multi-04.s1.01,multi-01.s2.03 > multi-04.s1.02 | 임계점에서 이계 편도함수 판정식을 계산한다.
multi-04.s1.02 > multi-04.s1.03 | 판정식이 결정하지 못하는 점을 따로 조사한다.
multi-04.s1.02,der.extrema.01 > multi-04.s2.01 | 내부 임계점과 경계의 최적값 후보를 비교한다.
multi-02.s2.01,linalg-03.s2.02 > multi-04.s2.02 | 목적함수와 제약함수의 기울기 조건을 연립한다.
multi-04.s2.02 > multi-04.s2.03 | 제약별 승수를 두어 기울기 조건을 확장한다.
multi-04.s2.02,circle.01 > multi-04.s2.04 | 거리의 제곱을 목적함수로 두어 최적화한다.
multi-01.s2.03,der.taylor.01 > multi-04.s3.01 | 이계 편미분까지의 항으로 다변수 테일러 다항식을 만든다.
der.taylor.03 > multi-04.s3.02 | 일변수 전개식에 여러 변수의 식을 대입한다.
int.def.03 > multi-05.s1.01 | 다른 변수를 고정하여 정적분을 차례로 계산한다.
multi-05.s1.01 > multi-05.s1.02,multi-05.s1.03 | 반복적분의 순서와 변수 분리 조건을 적용한다.
basic.func.graph.05 > multi-05.s2.01 | 경계곡선으로 적분 영역의 범위를 읽는다.
multi-05.s2.01,multi-05.s1.01 > multi-05.s2.02 | 일반 영역의 범위에 맞게 반복적분한다.
multi-05.s2.01,multi-05.s1.02 > multi-05.s2.03 | 같은 영역을 다른 적분 순서로 표현한다.
multi-05.s2.02,basic.func.move.03 > multi-05.s2.04 | 영역과 피적분함수의 대칭을 확인한다.
multi-05.s2.02 > multi-05.s2.05 | 이중적분을 영역 넓이로 나누어 평균값을 구한다.
integ-04.s1.02,multi-05.s2.01 > multi-05.s3.01 | 평면 영역의 경계를 반지름과 각으로 표현한다.
multi-05.s3.01,multi-05.s1.01 > multi-05.s3.02 | 극좌표의 면적 요소를 포함해 적분한다.
multi-05.s3.02,integ-03.s1.01 > multi-05.s3.03 | 무한 영역의 극좌표 적분으로 가우스 적분을 계산한다.
multi-05.s2.02 > multi-05.s4.01,multi-05.s4.02 | 높이 또는 두 높이의 차를 이중적분한다.
multi-05.s2.02,multi-01.s2.01 > multi-05.s4.03 | 편도함수로 면적 배율을 구해 적분한다.
multi-01.s2.01,linalg-01.s3.01 > multi-05.s5.01 | 변수변환의 편도함수 행렬식을 구한다.
multi-05.s2.01,basic.equality.06 > multi-05.s5.02 | 변환식으로 경계곡선을 단순화한다.
multi-05.s5.01,multi-05.s5.02,multi-05.s1.01 > multi-05.s5.03 | 새 영역과 야코비안의 절댓값을 함께 적용한다.
multi-05.s2.02 > multi-05.s6.01,multi-05.s6.02,multi-05.s6.03 | 밀도를 영역별로 적분해 정규화와 확률 및 주변량을 구한다.
multi-05.s2.01 > multi-06.s1.01 | 평면 영역의 범위 설정을 공간의 단면으로 확장한다.
multi-06.s1.01,multi-05.s1.01 > multi-06.s1.02,multi-06.s1.03 | 공간 범위에 맞춰 반복적분하거나 순서를 바꾼다.
multi-06.s1.02 > multi-06.s1.04 | 피적분함수 1의 삼중적분으로 부피를 구한다.
integ-04.s1.02 > multi-06.s2.01 | 평면 극좌표에 높이 좌표를 더한다.
multi-06.s2.01,multi-06.s1.01 > multi-06.s2.02 | 입체의 경계를 원주좌표로 표현한다.
multi-06.s2.02,multi-06.s1.02 > multi-06.s2.03 | 원주좌표의 부피 요소를 넣어 적분한다.
trig.def.02 > multi-06.s3.01 | 거리와 두 각의 삼각함수로 공간 좌표를 바꾼다.
multi-06.s3.01,multi-06.s1.01 > multi-06.s3.02 | 입체의 경계를 거리와 각으로 표현한다.
multi-06.s3.02,multi-06.s1.02 > multi-06.s3.03 | 구면좌표의 부피 요소를 넣어 적분한다.
multi-06.s2.02,multi-06.s3.02 > multi-06.s3.04 | 대칭성과 경계 형태에 맞는 좌표계를 고른다.
multi-06.s1.02,multi-05.s2.02 > multi-06.s4.01,multi-06.s4.02,multi-06.s4.03 | 밀도와 위치의 곱을 적분해 질량·모멘트를 구한다.
la.vector.01 > multi-09.s1.01,multi-09.s1.03 | 각 점에 대응하는 수와 벡터를 구별하고 그린다.
multi-02.s2.01 > multi-09.s1.02 | 기울기벡터를 점마다 대응시킨다.
multi-01.s2.01,multi-09.s1.01 > multi-09.s2.01,multi-09.s2.02 | 벡터장의 각 성분을 편미분하여 발산과 회전을 계산한다.
multi-09.s2.01,multi-09.s2.02,multi-01.s2.04 > multi-09.s2.03 | 혼합 편미분의 교환 조건으로 벡터미분 항등식을 해석한다.
multi-09.s2.01,multi-09.s2.02 > multi-09.s2.04 | 발산이나 회전이 0인지 확인한다.
multi-01.s2.03 > multi-09.s2.05 | 이계 편도함수의 합을 구한다.
multi-09.s2.01,multi-09.s2.02,der.rules.03 > multi-09.s2.06 | 곱의 미분법을 벡터미분에 적용한다.
multi-03.s1.02 > engmath-01.s1.01 | 곡선을 한 매개변수로 나타낸다.
engmath-01.s1.01,multi-03.s1.04,int.def.03 > engmath-01.s1.02 | 곡선 길이 요소로 스칼라함수를 적분한다.
engmath-01.s1.01,int.calc.sub.02 > engmath-01.s1.03 | 좌표 미분요소를 매개변수로 바꾸어 적분한다.
engmath-01.s1.03 > engmath-01.s1.04 | 적분 방향을 반대로 하여 부호를 비교한다.
engmath-01.s1.02 > engmath-01.s1.05 | 곡선 위 밀도와 위치의 적분으로 질량중심을 구한다.
engmath-01.s1.03,linalg-04.s2.01 > engmath-01.s2.01 | 힘과 이동벡터의 내적을 선적분한다.
multi-09.s2.02 > engmath-01.s2.02 | 정의역 조건과 회전을 확인하여 보존성을 판단한다.
multi-01.s2.01,int.indef.01 > engmath-01.s2.03 | 주어진 편도함수 성분을 적분해 퍼텐셜을 복원한다.
engmath-01.s2.02,engmath-01.s2.03 > engmath-01.s2.04 | 퍼텐셜의 두 끝값 차이로 선적분한다.
engmath-01.s1.03,multi-05.s2.02,multi-01.s2.01 > engmath-01.s3.01 | 경계 선적분과 영역 이중적분을 연결한다.
engmath-01.s3.01 > engmath-01.s3.02,engmath-01.s3.03 | 그린 정리의 피적분함수와 영역 조건을 조정한다.
multi-03.s1.02 > engmath-02.s1.01 | 공간의 세 좌표를 두 매개변수로 표현한다.
engmath-02.s1.01,multi-01.s2.01,linalg-04.s3.01 > engmath-02.s1.02 | 두 접벡터의 외적 크기로 면적 요소를 구한다.
engmath-02.s1.02,multi-05.s1.01 > engmath-02.s1.03 | 면적 요소를 포함한 이중적분을 계산한다.
engmath-02.s1.03 > engmath-02.s1.04 | 곡면 위 밀도와 위치의 모멘트를 적분한다.
engmath-02.s1.02,la.vector.03 > engmath-02.s2.01 | 외적을 정규화하고 곡면의 방향을 정한다.
engmath-02.s2.01,engmath-02.s1.03,linalg-04.s2.01 > engmath-02.s2.02 | 벡터장과 단위법선의 내적을 면적분한다.
engmath-02.s2.02,multi-09.s2.01,multi-06.s1.02 > engmath-02.s3.01 | 닫힌 곡면의 유량을 발산의 부피적분으로 바꾼다.
engmath-02.s3.01 > engmath-02.s3.02,engmath-02.s3.06 | 추가 면 또는 제외한 특이점의 경계 기여를 반영한다.
engmath-01.s2.01,multi-09.s2.02,engmath-02.s2.02 > engmath-02.s3.03 | 경계의 선적분과 회전의 유량을 연결한다.
engmath-02.s3.03 > engmath-02.s3.04 | 경계와 방향을 보존하는 다른 곡면을 선택한다.
engmath-01.s3.01,engmath-02.s3.01,engmath-02.s3.03 > engmath-02.s3.05 | 정리별 적분 대상과 경계 조건을 비교한다.
der.def.04,diff-03.s3.01 > engmath-03.s1.01,engmath-03.s1.02 | 도함수의 차수와 미지함수에 대한 선형성을 읽는다.
der.def.04,basic.expr.05 > engmath-03.s1.03 | 함수를 미분한 뒤 방정식에 대입한다.
engmath-03.s1.03 > engmath-03.s1.04 | 임의상수를 포함한 해와 특정 해를 구별한다.
engmath-03.s1.04,basic.equality.03 > engmath-03.s1.05 | 초기조건을 대입하여 상수를 정한다.
der.def.04,basic.equality.06 > engmath-03.s1.06 | 곡선족을 미분하여 상수를 소거한다.
engmath-03.s1.02,basic.frac.02 > engmath-03.s2.01 | 두 변수의 식이 곱으로 분리되는지 확인한다.
engmath-03.s2.01,int.indef.01 > engmath-03.s2.02 | 변수를 양변에 분리하고 적분한다.
engmath-03.s2.02,der.rules.05 > engmath-03.s2.03,engmath-03.s2.04,engmath-03.s2.05 | 치환 후 연쇄법칙으로 새 미분방정식을 세운다.
engmath-03.s1.02 > engmath-03.s3.01 | 변수의 비로 표현되는 동차형을 판별한다.
engmath-03.s3.01,engmath-03.s2.02,der.rules.03 > engmath-03.s3.02 | y=ux 치환의 도함수로 변수분리형을 만든다.
multi-01.s2.01 > engmath-03.s4.01 | 두 계수함수의 교차 편도함수를 비교한다.
engmath-03.s4.01,int.indef.01 > engmath-03.s4.02 | 완전미분의 퍼텐셜 함수를 적분으로 구한다.
engmath-03.s4.01,int.indef.03 > engmath-03.s5.01 | 완전미분 조건에서 적분인수를 계산한다.
engmath-03.s5.01,engmath-03.s4.02 > engmath-03.s5.02 | 적분인수를 곱한 뒤 완전미분방정식을 푼다.
engmath-03.s1.02,basic.equality.06 > engmath-03.s5.03 | 일계 선형식을 표준형으로 정리한다.
engmath-03.s5.03,int.indef.03,der.rules.03 > engmath-03.s5.04 | 곱의 도함수 형태가 되도록 적분인수를 사용한다.
engmath-03.s5.04,der.rules.05 > engmath-03.s6.01 | 종속변수의 거듭제곱을 치환하여 선형화한다.
engmath-03.s1.03 > engmath-03.s6.02 | 시간에 따라 변하지 않는 해를 방정식에 대입한다.
engmath-03.s6.02,der.graph.01 > engmath-03.s6.03,engmath-03.s6.05 | 평형점 양옆 도함수의 부호로 해의 방향을 읽는다.
engmath-03.s2.02,linear.07 > engmath-03.s6.04 | 수직인 기울기의 관계로 직교절선 방정식을 만든다.
engmath-03.s1.02,basic.eq.disc.01,diff-03.s2.02 > engmath-04.s1.01,engmath-04.s1.02 | 상수계수 선형식의 특성근으로 지수형 해를 구성한다.
engmath-04.s1.01,complex.basic.05 > engmath-04.s1.03 | 켤레복소 특성근의 지수해를 실수 삼각해로 바꾼다.
engmath-04.s1.01,engmath-03.s1.05 > engmath-04.s1.04,engmath-04.s1.05 | 해의 상수를 초기조건이나 경계조건으로 정한다.
linalg-06.s1.04 > engmath-04.s1.06 | 해와 도함수의 론스키안으로 독립성을 확인한다.
engmath-04.s1.01,engmath-03.s1.02 > engmath-04.s2.01 | 선형성으로 제차해와 특수해를 합한다.
engmath-04.s2.01,der.def.04 > engmath-04.s2.02 | 우변의 함수족을 미분할 때 유지되는 형태를 고른다.
engmath-04.s2.02,basic.equality.07 > engmath-04.s2.03 | 특수해를 대입하여 미정계수를 결정한다.
engmath-04.s2.02,engmath-04.s1.01 > engmath-04.s2.04 | 제차해와 겹치는 후보에 추가 인자를 붙인다.
engmath-04.s2.01 > engmath-04.s2.05 | 선형성으로 우변별 특수해를 더한다.
der.def.04 > engmath-04.s3.01 | 미분을 연산자로 표현한다.
engmath-04.s3.01,diff-03.s2.02 > engmath-04.s3.02 | 지수함수의 미분 성질로 역연산자를 계산한다.
engmath-04.s3.01,diff-03.s2.01 > engmath-04.s3.03 | 삼각함수의 반복 미분 성질을 이용한다.
engmath-04.s3.01,der.rules.01 > engmath-04.s3.04 | 다항식의 반복 미분이 유한 단계에서 끝남을 이용한다.
engmath-04.s3.02,der.rules.03 > engmath-04.s3.05 | 지수 인자를 분리한 연산자 이동을 적용한다.
engmath-04.s1.06,int.indef.01,linalg-03.s2.02 > engmath-04.s4.01 | 두 해의 계수함수를 연립식과 적분으로 구한다.
der.rules.03,engmath-03.s2.02 > engmath-04.s4.02 | 알려진 해를 인자로 두고 미분방정식의 차수를 낮춘다.
engmath-04.s1.01,basic.poly.div.05 > engmath-05.s1.01 | 고계 특성다항식을 인수분해해 지수해를 구성한다.
engmath-05.s1.01,engmath-04.s1.03 > engmath-05.s1.02 | 중복도와 복소근에 맞는 독립 해를 만든다.
engmath-05.s1.01,engmath-04.s2.03 > engmath-05.s1.03 | 고계 제차해에 비제차 특수해를 더한다.
engmath-05.s1.01 > engmath-05.s1.04 | 지수형 해에서 특성다항식을 복원한다.
der.rules.01,engmath-03.s1.02 > engmath-06.s1.01 | 거듭제곱 해를 대입하여 보조방정식을 만든다.
engmath-06.s1.01,basic.eq.disc.01 > engmath-06.s1.02 | 보조근의 종류에 맞게 독립 해를 구성한다.
der.rules.05,exp.func.01 > engmath-06.s1.03 | 지수 치환으로 변수계수 미분식을 바꾼다.
engmath-06.s1.03,engmath-04.s4.01 > engmath-06.s1.04 | 변환된 비제차식을 푸는 방법을 적용한다.
engmath-03.s1.02 > engmath-06.s2.01 | 미분방정식 계수의 특이성을 조사한다.
engmath-06.s2.01,multi-08.s1.03,basic.equality.07 > engmath-06.s2.02 | 멱급수를 대입하여 같은 차수의 계수를 비교한다.
engmath-06.s2.02,seq.induction.01 > engmath-06.s2.03 | 계수 점화식으로 항을 계산한다.
engmath-06.s2.02 > engmath-06.s2.04 | 가장 낮은 차수의 계수 조건으로 지수를 정한다.
engmath-06.s2.01,multi-08.s1.01 > engmath-06.s2.05 | 계수의 특이점과 멱급수의 수렴 범위를 연결한다.
engmath-05.s1.01 > engmath-07.s1.01 | 미지함수를 소거한 고계 방정식을 푼다.
la.matrix.03,engmath-03.s1.02 > engmath-07.s1.02 | 일계 선형 연립식을 행렬곱으로 나타낸다.
engmath-07.s1.02,linalg-07.s1.02 > engmath-07.s1.03,engmath-07.s1.04 | 계수행렬의 고윳값과 고유벡터로 연립계의 해를 구성한다.
engmath-03.s1.01,engmath-07.s1.02 > engmath-07.s1.05 | 도함수를 새로운 변수로 도입하여 일계계로 만든다.
linalg-03.s2.02 > engmath-07.s2.01 | 모든 변화율이 0인 연립식을 푼다.
engmath-07.s2.01,linalg-07.s1.01 > engmath-07.s2.02,engmath-07.s2.03 | 고윳값의 부호와 실수부로 평형점 거동을 읽는다.
multi-01.s2.01,engmath-07.s2.01 > engmath-07.s2.04 | 평형점의 야코비안으로 비선형계를 선형근사한다.
basic.expr.01,engmath-03.s2.02 > engmath-08.s1.01,engmath-08.s1.02,engmath-08.s1.03 | 변화율을 수량의 함수로 모델링하고 변수분리하여 푼다.
basic.expr.01,engmath-03.s5.04 > engmath-08.s1.04,engmath-08.s1.05,engmath-08.s1.06 | 유입·유출 또는 힘과 회로의 관계를 일계 선형식으로 푼다.
engmath-07.s1.02,basic.expr.01 > engmath-08.s2.01 | 연결된 두 양의 변화율을 연립식으로 세운다.
engmath-04.s1.01,der.rate.01 > engmath-08.s2.02 | 위치·속도·가속도로 운동식을 세우고 푼다.
engmath-04.s1.01,engmath-04.s1.03 > engmath-08.s2.03 | 특성근의 종류로 감쇠 거동을 분류한다.
engmath-04.s2.04,engmath-08.s2.02 > engmath-08.s2.04 | 외력의 주파수와 제차 진동의 중첩 조건을 조사한다.
integ-03.s1.01,exp.func.01 > engmath-09.s1.01 | 지수 가중 함수의 이상적분으로 라플라스 변환을 구한다.
engmath-09.s1.01 > engmath-09.s1.02,engmath-09.s1.03 | 정의 적분에서 기본 변환과 선형성을 읽는다.
engmath-09.s1.02,basic.frac.04 > engmath-09.s1.04 | 부분분수로 나눠 기본 변환표의 역을 적용한다.
engmath-09.s1.02 > engmath-09.s2.01,engmath-09.s2.02 | 지수 가중과 변환변수 이동의 관계를 이용한다.
engmath-09.s1.02,basic.poly.factor.01 > engmath-09.s2.03 | 분모를 기본 삼각함수 변환의 형태로 만든다.
engmath-09.s1.01,der.def.04 > engmath-09.s3.01 | 변환변수의 미분을 시간함수의 곱셈과 연결한다.
engmath-09.s1.01,int.def.03 > engmath-09.s3.02 | 변환의 적분 성질로 시간변수 나눗셈을 계산한다.
engmath-09.s3.01,diff-03.s2.03,diff-03.s2.04 > engmath-09.s3.03 | 변환식을 미분해 기본 역변환 형태로 바꾼다.
engmath-09.s1.01,integ-03.s1.01 > engmath-09.s3.04 | 정의 적분과 변환 성질로 이상적분을 구한다.
engmath-09.s1.01,integ-01.s3.01 > engmath-09.s4.01 | 부분적분으로 도함수의 변환과 초기값을 연결한다.
engmath-09.s1.02,int.indef.01 > engmath-09.s4.02 | 시간 적분과 변환변수 나눗셈의 관계를 이용한다.
engmath-09.s4.01,engmath-09.s1.04,engmath-03.s1.05 > engmath-09.s4.03 | 초기값을 포함한 변환식을 풀고 역변환한다.
basic.func.graph.05 > engmath-09.s5.01 | 함수가 바뀌는 구간을 계단함수로 표현한다.
engmath-09.s1.01 > engmath-09.s5.02,engmath-09.s5.03 | 충격함수와 주기함수의 변환식을 적용한다.
engmath-09.s5.01,engmath-09.s1.02 > engmath-09.s6.01,engmath-09.s6.02 | 시간지연과 변환식의 지수 인자를 연결한다.
engmath-09.s6.01,engmath-09.s4.03 > engmath-09.s6.03 | 구간별 입력을 변환하여 초기값 문제를 푼다.
int.def.03 > engmath-09.s7.01 | 이동된 두 함수의 곱을 정적분한다.
engmath-09.s7.01,engmath-09.s1.02 > engmath-09.s7.02 | 변환식의 곱을 시간영역 합성곱으로 바꾼다.
engmath-09.s7.02,engmath-09.s4.02 > engmath-09.s7.03 | 합성곱 적분방정식을 변환영역의 대수식으로 푼다.
engmath-09.s4.03,linalg-03.s2.02 > engmath-09.s8.01 | 변환된 연립식을 풀고 각 성분을 역변환한다.
engmath-09.s4.03,engmath-09.s5.02 > engmath-09.s8.02 | 충격 입력의 변환을 초기값 해에 포함한다.
engmath-09.s4.01,engmath-09.s4.02 > engmath-09.s8.03 | 미분과 적분을 포함한 식을 변환하여 푼다.
int.calc.trig.02,trig.graph.03 > engmath-10.s1.01 | 주기 구간에서 삼각함수와의 적분으로 푸리에 계수를 구한다.
engmath-10.s1.01,int.calc.basic.03 > engmath-10.s1.02 | 함수의 대칭성으로 사인 또는 코사인 계수를 줄인다.
engmath-10.s1.02 > engmath-10.s1.03 | 반구간 함수를 홀수 또는 짝수로 확장한다.
engmath-10.s1.01,lim.def.01 > engmath-10.s1.04 | 양쪽 극한으로 불연속점의 급수 수렴값을 읽는다.
engmath-10.s1.04 > engmath-10.s1.05 | 적절한 점을 급수에 대입해 합을 구한다.
engmath-10.s1.01,int.calc.trig.02 > engmath-10.s1.06 | 직교성과 계수로 함수의 제곱적분을 연결한다.
engmath-10.s1.01,complex.basic.05 > engmath-10.s1.07 | 삼각함수를 복소지수로 표현하여 계수를 바꾼다.
integ-03.s1.01,trig.def.02 > engmath-10.s2.01,engmath-10.s2.03 | 무한구간의 진동 적분으로 함수와 주파수 표현을 연결한다.
engmath-10.s2.01,int.calc.basic.03 > engmath-10.s2.02 | 홀짝 대칭으로 사인·코사인 적분을 분리한다.
engmath-10.s2.03,der.def.04,basic.func.move.02 > engmath-10.s2.04 | 이동과 미분이 푸리에 변환에 주는 효과를 적용한다.
engmath-10.s2.01,integ-03.s1.01 > engmath-10.s2.05 | 푸리에 적분의 특정값으로 이상적분을 계산한다.
`;

export const foundationPrerequisiteRules=String.raw`
basic.fraction.04,basic.root.01 > basic.amgm.01 | 분수와 제곱근으로 두 평균을 계산한다.
basic.expr.04,basic.func.def.01 > quad.graph.01 | 함수식의 차수와 계수로 이차함수의 표현형을 구별한다.
basic.fraction.04 > trig.radian.01 | 각도 단위의 비를 이용해 도와 라디안을 변환한다.
basic.func.graph.01 > trig.radian.02 | 좌표축을 기준으로 동경과 사분면을 읽는다.
basic.fraction.04 > trig.def.01 | 직각삼각형 두 변의 길이 비를 계산한다.
basic.expr.05,basic.number.05 > seq.basic.01 | 첫 항에 일정한 차이를 반복해서 더한다.
basic.exp.01,basic.expr.05 > seq.basic.03 | 첫 항에 일정한 비의 거듭제곱을 곱한다.
basic.expr.05 > seq.sigma.01 | 첨자에 값을 대입하며 합 기호를 풀어 쓴다.
basic.number.05 > la.vector.01,la.matrix.02 | 성분마다 부호가 있는 수의 연산을 수행한다.
basic.root.01,basic.exp.01 > la.vector.02 | 성분 제곱합의 제곱근으로 벡터 크기를 계산한다.
`;

/** Undirected links: useful conceptual bridges, never route prerequisites. */
export const conceptualRules=String.raw`
basic.expr.07 > basic.expr.09 | 분배법칙과 공통인수 묶기는 전개와 인수분해의 역관계다.
basic.eq.solve.01 > basic.eq.disc.01 | 같은 이차방정식을 푸는 서로 다른 방법이다. 어느 한 방법이 다른 방법의 필수 선수는 아니다.
basic.eq.disc.03 > quad.disc.01 | 판별식의 근 개수는 포물선과 축의 교점 개수에 대응한다.
basic.func.comp.04 > log.func.01 | 로그함수는 역함수라는 일반 개념의 구체적인 예다.
trig.def.02 > complex.to_polar.02 | 단위원 좌표와 복소수의 극형식은 같은 크기·각 표현을 공유한다.
complex.to_polar.02 > integ-04.s1.02 | 복소수 극형식과 평면 극좌표는 동일한 좌표변환식을 사용한다.
der.def.04 > int.indef.01 | 미분과 부정적분은 도함수와 원시함수의 역관계다.
der.rules.05 > integ-01.s2.01 | 연쇄법칙의 역과정이 치환적분이다.
der.rules.03 > integ-01.s3.01 | 곱의 미분법을 적분 형태로 고친 것이 부분적분이다.
der.taylor.02 > multi-08.s1.04 | 테일러 전개와 기하급수 변형은 함수를 멱급수로 표현하는 두 접근이다.
linalg-03.s1.04 > linalg-06.s3.04 | 피벗 수와 영공간의 차원은 계수·퇴화차수 정리로 연결된다.
linalg-04.s2.04 > linalg-09.s2.02 | 최소제곱해는 열공간 위 직교사영으로 해석된다.
linalg-07.s2.03 > engmath-07.s1.03 | 계수행렬의 고유기저는 연립미분방정식을 독립된 방향으로 나눈다.
linalg-09.s3.03 > multi-04.s1.02 | 헤시안 이차형식의 부호가 다변수 임계점 분류와 연결된다.
int.def.03 > engmath-01.s2.04 | 선적분의 기본정리는 원시함수의 끝값 차이라는 원리를 확장한다.
engmath-01.s3.01 > engmath-02.s3.03 | 그린 정리는 평면에서 스토크스 정리의 관계를 보여준다.
engmath-02.s3.01 > engmath-02.s3.03 | 두 정리는 내부의 미분량과 경계의 적분량을 연결하지만 사용하는 미분 연산은 다르다.
engmath-09.s1.01 > engmath-10.s2.03 | 라플라스 변환과 푸리에 변환은 적분을 통해 함수를 다른 표현으로 옮긴다.
`;
