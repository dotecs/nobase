import type { PricingContent } from './types';

const commonFeatures = [
  { text: '전 과목 온라인 강의' },
  { text: '2028년 1월 31일까지 이용' },
];

const transfer: PricingContent = {
  hero: {
    title: ['나에게 맞는', '환승 플랜을 선택하세요'],
    subtitle: '강의는 모두 같습니다. 사람이 얼마나 함께하는지만 다릅니다.',
    background: '/pricing/n-training/hero-bg.webp',
  },
  storeOnly: true,
  unavailableLabel: '12월 21일 판매 시작',
  capacityNote: '세 플랜을 합쳐 선착순 10명입니다. 10명이 차면 닫습니다.',
  plans: [
    {
      match: 'PREMIUM', checkoutUrl: '',
      eyebrow: 'PREMIUM', name: '프리미엄 환승', tagline: '처음부터 끝까지 함께 가고 싶다면',
      icon: '/pricing/n-training/plan-premium.webp', highlight: true,
      features: [...commonFeatures, { text: '실시간 1:1 강의 무제한', emphasis: true }, { text: '개인별 맞춤 설명 영상', emphasis: true }],
    },
    {
      match: 'STANDARD', checkoutUrl: '',
      eyebrow: 'STANDARD', name: '스탠다드 환승', tagline: '막힐 때 물어볼 사람이 필요하다면',
      icon: '/pricing/n-training/plan-standard.webp',
      features: [...commonFeatures, { text: '실시간 1:1 강의 매월 4시간', emphasis: true }],
    },
    {
      match: 'BASIC', checkoutUrl: '',
      eyebrow: 'BASIC', name: '베이직 환승', tagline: '혼자서도 꾸준히 갈 수 있다면',
      icon: '/pricing/n-training/plan-basic.webp', features: commonFeatures,
    },
  ],
  commonBenefits: {
    title: '모든 플랜 공통', subtitle: '어떤 플랜이든 강의와 학습 기능은 똑같이 제공됩니다.',
    items: [
      { symbol: 'book', title: '전 과목 온라인 강의', description: '공개된 과목과 이용 기간 안에 공개되는 과목을 모두 수강합니다.' },
      { symbol: 'check', title: '과목별 연습 문제와 진도 기록', description: '무엇을 할 수 있게 됐는지 과목마다 확인합니다.' },
      { symbol: 'calendar', title: '2028년 1월 31일까지 이용', description: '2028학년도 시험까지 이용합니다.' },
    ],
  },
  footnote: '※ 1:1 실시간 강의는 Zoom으로 진행합니다. STANDARD의 매월 4시간은 그달 안에 쓰는 시간이며, 쓰지 않은 시간은 다음 달로 넘어가지 않습니다.',
};
export default transfer;
