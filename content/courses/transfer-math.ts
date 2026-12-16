import { trainingLanding } from './n-training';

export const transferLanding = {
  links: { pricing: '/courses/transfer-math/pricing', compare: '/courses/transfer-math/pricing#plans', free: '/free', subjects: '/subjects' },
  navigation: [
    { label: '과정 소개', href: '#overview' }, { label: '커리큘럼', href: '#curriculum' },
    { label: '학습 지원', href: '#support' }, { label: '플랜 안내', href: '#plans' },
  ],
  cta: { primary: '나에게 맞는 플랜 보기', free: '무료 강의 20강 먼저 보기', header: '플랜 보기', compare: '플랜별 지원 비교하기', subjects: '과목별로 자세히 보기' },
  background: '/pricing/n-training/hero-bg.webp',
  hero: {
    eyebrow: '노베이스 편입수학', title: ['3학년은', '서울에서.'],
    description: ['기초가 없어도 시작하는 편입수학.', '수 체계부터 미분·적분까지, 한 과목씩 순서대로.'],
    evidence: [
      { title: '수학 한 과목', text: '편입수학에만 집중합니다' },
      { title: '무료 20강', text: '수학 기초 과목 전체 공개' },
      { title: '2028년 1월까지', text: '2028학년도 시험까지 이용' },
    ],
  },
  overview: {
    title: ['편입수학, 어디서부터 해야 할지', '몰라서 못 시작했다면.'],
    questions: ['수학을 놓은 지 오래됐어요', '일하면서 준비할 수 있을까요?', '인강이 너무 많아서 뭘 들어야 할지 모르겠어요'],
    description: '환승수학은 강좌를 고르게 하지 않습니다. 수학 기초에서 시작해 정해진 순서대로 한 과목씩 올라갑니다. 각 과목에는 "이걸 할 수 있어야 다음으로 간다"는 기준이 있고, 강의와 연습 문제가 그 기준에 맞춰져 있습니다.',
    subtitle: '이런 분을 위한 과정입니다',
    audience: ['일반편입·학사편입을 준비하는 분', '수학 기초가 없거나 오래 쉰 분', '일과 공부를 병행하는 분', '인서울 대학 편입이 목표인 분'],
    strip: '고르지 않아도 됩니다. 순서대로만 따라오세요.',
  },
  curriculum: {
    eyebrow: 'CURRICULUM', title: ['첫 줄부터 다시,', '미분·적분까지.'],
    description: '12월 21일에 네 과목이 열립니다. 그 뒤로 매달 한 과목씩 열립니다.',
    columns: ['순서', '과목', '상태'],
    subjects: [
      { order: '1', name: '수학 기초', status: '공개 중 · 무료 20강', available: true },
      { order: '2', name: '기본 함수', status: '12월 21일 공개', available: false },
      { order: '3', name: '미분법', status: '12월 21일 공개', available: false },
      { order: '4', name: '적분법', status: '12월 21일 공개', available: false },
      { order: '5', name: '대수와 기하', status: '2027년 1월 공개', available: false },
      { order: '6', name: '선형대수학', status: '2027년 2월 공개', available: false },
      { order: '7', name: '다변수미적분', status: '2027년 3월 공개', available: false },
      { order: '8', name: '공학수학', status: '2027년 4월 공개', available: false },
      { order: '선택', name: '확률과 통계', status: '2027년 5월 공개', available: false },
    ],
    steps: [
      { title: '강의', text: '필기가 화면에 나타나고 설명이 이어집니다' },
      { title: '연습', text: '과목마다 정해진 능력을 문제로 확인합니다' },
      { title: '기록', text: '무엇을 할 수 있게 됐는지 과목마다 남습니다' },
    ],
    note: '이용 기간 안에 공개되는 모든 과목을 추가 비용 없이 수강합니다.',
  },
  abilities: {
    title: ['"들었다"가 아니라', '"할 수 있다"로 확인합니다.'],
    description: '과목마다 할 수 있어야 하는 것을 목록으로 정해 두었습니다. 강의를 끝까지 봤는지가 아니라, 이 목록을 채웠는지로 진도를 봅니다.',
    items: [
      { id: 'a.basic.fraction.03', subject: '수학 기초', text: '분모가 다른 분수를 통분하여 더하고 뺄 수 있다' },
      { id: 'a.basic.abs.05', subject: '수학 기초', text: '절댓값이 하나 있는 부등식을 풀 수 있다' },
      { id: 'a.der.rules.05', subject: '미분법', text: '합성함수를 연쇄법칙으로 미분할 수 있다' },
      { id: 'a.der.tangent.01', subject: '미분법', text: '곡선 위의 점에서의 접선의 방정식을 구할 수 있다' },
      { id: 'a.int.calc.parts.01', subject: '적분법', text: '부분적분으로 정적분을 계산할 수 있다' },
      { id: 'a.int.area.02', subject: '적분법', text: '두 곡선 사이의 넓이를 구할 수 있다' },
    ],
  },
  support: {
    title: ['막히는 순간에는', '사람이 답합니다.'],
    description: ['예약한 시간에 Zoom으로 1:1 실시간 강의를 진행합니다.', '궁금한 내용을 바로 묻고 확인하세요.'],
    asset: '/landing/n-training/live-support.webp',
    steps: [
      { title: '사이트에서 예약', text: '원하는 시간에 1:1 강의를 예약합니다' },
      { title: 'Zoom 실시간 강의', text: '예약한 시간에 실시간으로 진행합니다' },
      { title: '질문하며 개념 확인', text: '궁금한 내용을 바로 묻고 확인합니다' },
    ],
    plans: [
      { title: '스탠다드', text: '실시간 1:1 강의 매월 4시간. 그달에 쓰지 않은 시간은 다음 달로 넘어가지 않습니다.', icon: '/pricing/n-training/plan-standard.webp' },
      { title: '프리미엄', text: '실시간 1:1 강의 무제한 + 개인별 맞춤 설명 영상', icon: '/pricing/n-training/plan-premium.webp' },
    ],
    note: '※ 1:1 실시간 강의는 STANDARD·PREMIUM 플랜에 포함됩니다.',
  },
  instructor: {
    title: ['기초가 없는 성인을', '가르쳐 온 사람이 만듭니다.'],
    asset: trainingLanding.instructor.asset, alt: trainingLanding.instructor.alt,
    name: trainingLanding.instructor.name, education: trainingLanding.instructor.education,
    credentials: trainingLanding.instructor.credentials,
    description: '수학을 오래 쉬었던 삼성전자 직장인들을 사내대학 입학시험까지 지도했습니다. 환승수학은 그 과정에서 반복해 확인한 것, 곧 어디서 막히고 무엇부터 다시 해야 하는지를 편입수학에 맞춰 다시 짠 과정입니다.',
  },
  value: {
    title: ['값이 낮은 이유를', '먼저 말씀드립니다.'],
    items: [
      { title: '수학 하나만 합니다', text: '다른 과목 강의를 묶어 팔지 않습니다.' },
      { title: '강좌를 쌓아 두지 않습니다', text: '고를 필요가 없도록 순서 하나만 만들었습니다. 듣지 않을 강의 값은 받지 않습니다.' },
      { title: '먼저 보여 드립니다', text: '수학 기초 20강은 무료입니다. 보고 결정하세요.' },
    ],
    note: '이번 모집은 선착순 10명입니다. 10명이 차면 닫습니다. 다음 모집부터는 가격이 달라질 수 있습니다.',
  },
  plans: { title: ['필요한 만큼만,', '나에게 맞는 플랜으로.'], description: '강의는 모두 같습니다. 사람이 얼마나 함께하는지만 다릅니다.' },
  faq: {
    title: ['시작 전,', '궁금한 점을 확인하세요.'],
    items: [
      { q: '기초가 전혀 없어도 되나요?', a: '수 체계와 분수 계산부터 시작합니다. 무료 20강을 먼저 보시고 따라올 수 있는지 확인해 보세요.' },
      { q: '일반편입과 학사편입 모두 해당되나요?', a: '네. 두 전형 모두를 대상으로 합니다.' },
      { q: '아직 열리지 않은 과목은 언제 볼 수 있나요?', a: '12월 21일에 수학 기초·기본 함수·미분법·적분법이 열리고, 2027년 1월부터 매달 한 과목씩 엽니다. 대수와 기하(1월), 선형대수학(2월), 다변수미적분(3월), 공학수학(4월), 확률과 통계(5월) 순서입니다.' },
      { q: '언제까지 수강할 수 있나요?', a: '2028년 1월 31일까지입니다.' },
      { q: '어떤 기기에서 볼 수 있나요?', a: 'PC, 태블릿, 스마트폰에서 수강할 수 있습니다. PC나 태블릿을 권합니다.' },
      { q: '교재는 따로 사야 하나요?', a: '사지 않습니다. 강의 필기와 문제가 모두 화면 안에 있고, 과목마다 필기 PDF를 내려받을 수 있습니다. 추가 비용은 없습니다.' },
      { q: '결제는 어디서 하나요?', a: '네이버 스마트스토어에서 결제합니다. 결제 후 받는 수강 시작 링크로 가입하면 바로 수강할 수 있습니다.' },
      { q: '환불은 어떻게 되나요?', a: '결제 후 7일 안에 유료 강의를 듣지 않았다면 전액 환불합니다. 7일 안에 강의를 들었다면 이용한 날만큼만 빼고 환불합니다. 7일이 지난 뒤에는 이용한 날만큼 빼고, 남은 금액의 10%를 뺀 나머지를 환불합니다. 약속한 달에 과목이 열리지 않으면 이용한 날만큼만 빼고 위약금 없이 환불합니다. 무료 20강은 이용으로 치지 않습니다.' },
    ],
    closing: ['3학년은 서울에서.', '첫 강의부터 시작해 보세요.'],
    description: '무료 20강으로 살펴보고, 필요한 플랜을 선택하세요.',
  },
};

const landing = {
  metadataTitle: '환승수학 | 노베이스 편입수학 온라인 강의 | 노베이스구조대',
  tagline: '기초가 없어도 시작하는 편입수학 온라인 강의. 수 체계부터 미분·적분까지 한 과목씩 순서대로 배웁니다.',
  transfer: transferLanding, audience: [], outcomes: [], body: [], testimonials: [], faq: [],
};
export default landing;
