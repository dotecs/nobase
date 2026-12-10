export type LineId = 'basics' | 'math' | 'start' | 'method' | 'stuck';
export type Station = { name: string; question: string; slug?: string; transfer?: LineId };
export type Line = { id: LineId; number: number; name: string; stations: Station[] };

export const lines: Line[] = [
  { id: 'basics', number: 1, name: '처음이라면', stations: [
    { name: '일반·학사편입', question: '일반편입과 학사편입은 무엇이 다른가' },
    { name: '학점은행제', question: '학점은행제로 편입 자격을 채울 수 있나' },
    { name: '전적대', question: '전적대는 얼마나 영향을 주나' },
    { name: '한 해 일정', question: '편입 한 해 일정' },
  ] },
  { id: 'math', number: 2, name: '편입수학이란', stations: [
    { name: '무엇을 배우나', question: '편입수학은 무엇을 배우나', slug: 'what-is-transfer-math' },
    { name: '공학수학', question: '공학수학까지 해야 하나', slug: 'engineering-math-needed' },
    { name: '학교별 범위', question: '학교별 수학 시험 범위' },
  ] },
  { id: 'start', number: 3, name: '시작하기', stations: [
    { name: '고등수학 어디까지', question: '고등수학을 어디까지 하고 시작하나', slug: 'high-school-math-before-start', transfer: 'math' },
    { name: '오래 쉬었다면', question: '수학을 놓은 지 오래됐는데 가능한가', slug: 'starting-after-long-break' },
    { name: '언제 시작하나', question: '언제 시작해야 하나, 달마다 어디까지 가야 하나', slug: 'when-to-start-and-monthly-pace' },
  ] },
  { id: 'method', number: 4, name: '공부 방법 고르기', stations: [
    { name: '학원·인강·독학', question: '학원·인강·독학은 무엇이 다른가', slug: 'academy-online-self-study' },
    { name: '드는 돈', question: '편입 준비에 드는 돈' },
  ] },
  { id: 'stuck', number: 5, name: '공부하다 막힐 때', stations: [
    { name: '자꾸 잊는다', question: '앞에서 배운 것을 자꾸 잊는다', slug: 'forgetting-earlier-chapters' },
    { name: '문제가 안 풀린다', question: '강의는 이해했는데 문제가 안 풀린다' },
    { name: '점수 정체', question: '점수가 오르지 않는다' },
    { name: '병행', question: '학교·직장과 같이 할 수 있나' },
  ] },
];

export const lineById = (id: LineId) => lines.find(line => line.id === id)!;
