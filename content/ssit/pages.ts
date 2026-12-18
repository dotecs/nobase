export type Page = {
  slug: string;
  menu: string;
  title: string;
  description: string;
  intro: string;
  status: 'draft' | 'published';
  publishedAt: string | null;
  updated: string;
};

export type Detail = Page & {
  summary: string[];
  sections: {
    id: string;
    question: string;
    answer: string;
    facts: string[];
    short?: string;
    text?: string;
    items?: string[];
    link?: [string, string];
  }[];
};

export const notice = '삼성전자나 삼성전자공과대학교가 운영하는 페이지가 아닙니다. 노베이스구조대가 공개 자료를 확인해 정리했습니다. 지원 전에는 반드시 그해 공식 모집 공고를 확인하세요.';

export const hub: Page & {
  h1: string;
  summary: string[];
  definition: string[];
  questions: { question: string; answer: string; facts: string[] }[];
} = {
  slug: '',
  menu: '기본 정보',
  title: 'SSIT HUB - 삼성전자공과대학교(SSIT) 정보',
  description: '삼성전자 사내대학 SSIT의 학위, 과정 기간, 지원 자격과 전형을 출처와 함께 정리했습니다.',
  intro: 'SSIT는 삼성전자가 임직원을 위해 운영하는 사내대학입니다. 정식 명칭은 삼성전자공과대학교이며, 1989년 반도체 사내 기술대학으로 시작해 2001년 정규 대학으로 승인됐습니다.',
  status: 'published',
  publishedAt: '2026-12-17',
  updated: '2026-12-17',
  h1: 'SSIT(삼성전자공과대학교) 정보를 출처와 함께 정리했습니다',
  summary: ['years-new', 'years-transfer', 'terms', 'degree', 'frequency'],
  definition: ['name', 'operator', 'history'],
  questions: [
    {
      question: 'SSIT를 졸업하면 학위가 나오나',
      answer: '2022년 회사 설명에 따르면 교육부가 인정하는 정규 학사학위를 받습니다.',
      facts: ['degree']
    },
    {
      question: 'SSIT는 어떤 제도로 운영되나',
      answer: '평생교육법에는 교육부장관의 인가를 받아 학력과 학위가 인정되는 사내대학 제도가 있습니다. 2004년 보도는 SSIT가 이 제도로 설치 인가를 받았다고 전했습니다.',
      facts: ['system', 'ssit-system']
    },
    {
      question: '고등학생도 지원할 수 있나',
      answer: '사내대학은 해당 사업장에서 일하는 사람 등을 대상으로 하는 제도입니다. 재직하지 않는 고등학생이 일반 대학처럼 지원하는 곳이 아닙니다.',
      facts: ['law-who']
    },
    {
      question: '앞으로 바뀌는 것이 있나',
      answer: '2027년 1월 17일부터 사내대학 제도에 대학원 형태가 더해집니다. SSIT에 어떤 영향이 있는지는 확인하지 못했습니다.',
      facts: ['law-change']
    }
  ]
};

export const details: Detail[] = [
  {
    slug: 'program',
    menu: '학사과정',
    title: 'SSIT 학사과정과 재학 생활',
    description: 'SSIT 학사과정의 기간, 학위, 전공, 재학 중 근무, 학비를 기준 연도와 출처를 붙여 정리했습니다.',
    intro: '입학하면 얼마나 다니고 무엇을 배우는지 회사의 공개 설명과 법령에서 옮겨 적었습니다. 2022년과 2024년 자료가 많으니 기준 연도를 함께 보세요.',
    status: 'published',
    publishedAt: '2026-12-17',
    updated: '2026-12-17',
    summary: ['years-new', 'years-transfer', 'terms', 'degree'],
    sections: [
      {
        id: 'duration',
        question: 'SSIT는 졸업까지 얼마나 걸리나',
        answer: 'SSIT 학사과정은 2022년 회사 설명 기준으로 1년 3학기제입니다. 신입생은 8학기로 약 2년 8개월, 편입생은 5학기로 약 1년 8개월을 다닙니다.',
        facts: ['terms', 'years-new', 'years-transfer', 'law-terms'],
        short: 'years-new'
      },
      {
        id: 'degree',
        question: 'SSIT를 졸업하면 어떤 학위를 받나',
        answer: '2022년 회사 설명에 따르면 교육부가 인정하는 정규 학사학위를 받습니다.',
        facts: ['degree', 'system'],
        short: 'degree'
      },
      {
        id: 'major',
        question: 'SSIT에서는 무엇을 전공하나',
        answer: '2022년 회사 설명에 나온 학부 전공은 반도체공학입니다. 2026년 설명은 학사과정 분야를 공정/설비, 인프라 등 반도체와 디스플레이 분야로 적었습니다.',
        facts: ['major', 'fields', 'tracks'],
        short: 'major'
      },
      {
        id: 'work',
        question: 'SSIT에 다니는 동안 일은 어떻게 하나',
        answer: '2024년 회사가 실은 글에서 한 졸업생은 학업 기간에 현업을 병행하지 않았다고 설명했습니다. 모든 재학생에게 같은 기준인지는 확인하지 못했습니다.',
        facts: ['work'],
        short: 'work'
      },
      {
        id: 'campus',
        question: 'SSIT 수업은 어디에서 하나',
        answer: '2022년 회사 설명에 나온 곳은 수원 성균관대 캠퍼스와 기흥 캠퍼스입니다.',
        facts: ['campus'],
        short: 'campus'
      },
      {
        id: 'tuition',
        question: 'SSIT 학비는 누가 내나',
        answer: '법령은 사내대학의 교육비를 고용주가 부담하는 것을 원칙으로 합니다. 2022년 보도는 SSIT에 등록금이 없다고 전했습니다.',
        facts: ['tuition-law', 'tuition'],
        short: 'tuition-law'
      },
      {
        id: 'graduate',
        question: '대학원 과정도 있나',
        answer: '삼성전자는 사내 기술대학원으로 성균관대 반도체디스플레이공학과와 DMC공학과를 개설했다고 설명합니다.',
        facts: ['graduate', 'graduate-degree'],
        short: 'graduate'
      }
    ]
  },
  {
    slug: 'admission',
    menu: '지원과 전형',
    title: 'SSIT 지원 자격과 전형',
    description: 'SSIT 지원 자격과 전형에서 공개 자료로 확인한 것과 모집 공고에서 확인할 것을 나눠 정리했습니다.',
    intro: '현행 모집요강을 공개 자료에서 찾지 못했습니다. 확인한 내용과 공고에서 직접 확인할 내용을 나눠 적습니다.',
    status: 'draft',
    publishedAt: null,
    updated: '2026-12-16',
    summary: ['frequency', 'exam', 'law-education', 'subjects'],
    sections: [
      {
        id: 'who',
        question: 'SSIT에는 누가 지원할 수 있나',
        answer: '법령상 사내대학은 해당 사업장의 종업원과 협력업체 종업원 등이 입학할 수 있습니다. SSIT가 정한 근속 연수, 직급, 소속 부문 요건은 확인하지 못했습니다.',
        facts: ['law-who', 'target-press', 'requirements'],
        short: 'requirements'
      },
      {
        id: 'education',
        question: 'SSIT 지원에 필요한 학력은 무엇인가',
        answer: '법령상 최소 학력은 고등학교 졸업 또는 동등 학력입니다. 2년제 학사학위과정은 전문대학 졸업 또는 동등 학력이 필요합니다.',
        facts: ['law-education', 'transfer-rule'],
        short: 'law-education'
      },
      {
        id: 'frequency',
        question: 'SSIT는 1년에 몇 번 뽑나',
        answer: '2022년 회사 설명에 따르면 신입생 모집은 매년 1회입니다. 올해 일정과 모집 인원은 확인하지 못했습니다.',
        facts: ['frequency', 'schedule', 'quota'],
        short: 'frequency'
      },
      {
        id: 'exam',
        question: 'SSIT 전형에는 무엇이 있나',
        answer: '2023년 회사가 실은 졸업생 글에는 입학 시험과 면접이 나옵니다. 현행 필기 과목은 확인하지 못했습니다.',
        facts: ['exam', 'subjects'],
        short: 'exam'
      },
      {
        id: 'past',
        question: '예전 보도에 나온 전형은 지금과 같은가',
        answer: '2007년과 2011년 보도에는 부서장 추천과 약 3개월의 예비 과정이 나옵니다. 지금도 그런지는 확인하지 못했으니 현행 기준으로 보지 마세요.',
        facts: ['past-recommend', 'past-prep'],
        text: '과거 보도'
      },
      {
        id: 'check',
        question: '모집 공고에서 무엇을 확인해야 하나',
        answer: '아래 항목은 해마다 달라질 수 있으니 공고에서 직접 확인하세요.',
        facts: [],
        text: '6개 항목',
        items: ['지원할 수 있는 소속과 근속 연수', '신입과 편입의 학력 요건', '필기 과목과 범위', '접수, 시험, 면접, 발표 날짜', '추천서 등 제출 서류', '모집 인원']
      }
    ]
  },
  {
    slug: 'prepare',
    menu: '준비하기',
    title: 'SSIT 준비 전에 알아 둘 것',
    description: 'SSIT 준비 과목에 관한 졸업생 설명과 노베이스구조대 과정의 구성, 무료 강의를 정리했습니다.',
    intro: '공식 과목표를 확인하지 못해, 졸업생의 공개 설명과 노베이스구조대 과정의 구성을 나눠 적습니다.',
    status: 'published',
    publishedAt: '2026-12-17',
    updated: '2026-12-17',
    summary: ['exam', 'studied', 'subjects'],
    sections: [
      {
        id: 'subjects',
        question: 'SSIT는 어떤 과목을 준비하나',
        answer: '2023년 회사가 실은 글에서 한 졸업생은 고등학교 수학, 물리, 화학을 다시 공부했다고 설명했습니다. 공식 과목표는 아니므로 그해 모집 공고를 확인하세요.',
        facts: ['studied', 'subjects'],
        short: 'studied'
      },
      {
        id: 'course',
        question: '노베이스구조대 과정은 어떻게 구성되나',
        answer: '노베이스구조대의 SSIT 준비 과정은 수학, 물리, 화학, 면접의 4개 영역이며 기초 수학 2주와 정규 과정 20주로 짜여 있습니다. SSIT가 정한 범위가 아니라 노베이스구조대가 정한 구성입니다.',
        facts: [],
        text: '4개 영역 · 22주',
        link: ['과정 소개 보기', '/courses/n-training']
      },
      {
        id: 'free',
        question: '무료로 먼저 볼 수 있는 강의가 있나',
        answer: '수학 기초 무료 강의가 있습니다. 1강부터 5강까지는 로그인 없이 볼 수 있습니다.',
        facts: [],
        text: '로그인 없이 5강',
        link: ['무료 강의 보기', '/free']
      }
    ]
  }
];

export const factsPage: Page = {
  slug: 'facts',
  menu: '사실 확인표',
  title: 'SSIT 사실 확인표',
  description: 'SSIT의 학위, 과정 기간, 지원과 전형에 관한 사실을 기준 시점, 출처, 확인 상태와 함께 한 표로 모았습니다.',
  intro: '이 안내에 쓴 사실을 한 표에 모았습니다. 항목마다 기준 시점과 출처를 적었고, 근거를 찾지 못한 항목은 확인 중으로 남겼습니다.',
  status: 'published',
  publishedAt: '2026-12-17',
  updated: '2026-12-17'
};

export const pages: Page[] = [hub, ...details, factsPage];
