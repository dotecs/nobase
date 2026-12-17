export type SourceKind = 'official' | 'law' | 'press';
export type Source = { id: string; kind: SourceKind; publisher: string; title: string; date?: string; url: string };
export type FactStatus = 'confirmed' | 'past' | 'press' | 'pending';
export type Fact = {
  id: string; group: 'org' | 'program' | 'admission';
  label: string;
  value: string | null;
  short?: string;
  basis: string | null;
  status: FactStatus; sources: string[]; checkedAt: string; note?: string;
};

export const sources: Source[] = [
  {
    id: 'samsung-2026',
    kind: 'official',
    publisher: '삼성전자',
    title: '지속가능경영: 외부 양성 및 사내 대학·대학원',
    date: '2026-06-26',
    url: 'https://www.samsung.com/sec/sustainability/popup/popup_doc/AY5kzvaK1dQAIx-T/'
  },
  {
    id: 'newsroom-2022',
    kind: 'official',
    publisher: '삼성전자 반도체 뉴스룸',
    title: 'SSIT 소개',
    date: '2022-11-09',
    url: 'https://news.samsungsemiconductor.com/kr/%EC%9E%84%EC%A7%81%EC%9B%90%EB%93%A4%EC%9D%98-%EB%81%8A%EC%9E%84%EC%97%86%EB%8A%94-%EC%84%B1%EC%9E%A5%EC%9D%84-%EB%8F%95%EB%8A%94-%EC%82%AC%EB%82%B4%EB%8C%80%ED%95%99-%EC%82%BC%EC%84%B1%EC%A0%84/'
  },
  {
    id: 'newsroom-2024',
    kind: 'official',
    publisher: '삼성전자 반도체 뉴스룸',
    title: 'SSIT 졸업생이 전하는 이야기',
    date: '2024-03-25',
    url: 'https://news.samsungsemiconductor.com/kr/ssit-%EC%A1%B8%EC%97%85%EC%83%9D%EC%9D%B4-%EC%A0%84%ED%95%98%EB%8A%94-%EC%9D%B4%EC%95%BC%EA%B8%B0/'
  },
  {
    id: 'newsroom-2023',
    kind: 'official',
    publisher: '삼성전자 반도체 뉴스룸',
    title: '우수 학사 졸업생 인터뷰',
    date: '2023-03-08',
    url: 'https://news.samsungsemiconductor.com/kr/%eb%88%88%ec%9d%b4-%eb%b6%80%ec%8b%9c%ea%b2%8c-9%eb%85%84-%ec%b0%a8-%eb%b0%98%eb%8f%84%ec%b2%b4-%ec%84%a4%eb%b9%84-%ec%97%94%ec%a7%80%eb%8b%88%ec%96%b4%ea%b0%80-%ec%82%bc%ec%84%b1%ec%a0%84%ec%9e%90/'
  },
  {
    id: 'law-32',
    kind: 'law',
    publisher: '국가법령정보센터',
    title: '평생교육법 제32조',
    date: '2026-12-03',
    url: 'https://www.law.go.kr/법령/평생교육법/제32조'
  },
  {
    id: 'decree',
    kind: 'law',
    publisher: '국가법령정보센터',
    title: '평생교육법 시행령 제35~46조',
    date: '2026-12-03',
    url: 'https://www.law.go.kr/법령/평생교육법시행령'
  },
  {
    id: 'imaeil-2004',
    kind: 'press',
    publisher: '매일신문',
    title: '2004-12-06 보도',
    date: '2004-12-06',
    url: 'https://www.imaeil.com/page/view/2004120609404702412'
  },
  {
    id: 'dnews-2025',
    kind: 'press',
    publisher: '대한경제',
    title: '2025-09-19 보도',
    date: '2025-09-19',
    url: 'https://www.dnews.co.kr/uhtml/view.jsp?idxno=202509180909221640059'
  },
  {
    id: 'mt-2022',
    kind: 'press',
    publisher: '머니투데이',
    title: '2022-09-30 보도',
    date: '2022-09-30',
    url: 'https://www.mt.co.kr/industry/2022/09/30/2022092915105360025'
  },
  {
    id: 'edaily-2011',
    kind: 'press',
    publisher: '이데일리',
    title: '2011-03-03 보도',
    date: '2011-03-03',
    url: 'https://www.edaily.co.kr/news/read?newsId=01098806596179712&mediaCodeNo=257'
  },
  {
    id: 'etnews-2007',
    kind: 'press',
    publisher: '전자신문',
    title: '2007-11-08 보도',
    date: '2007-11-08',
    url: 'https://www.etnews.com/200711070035'
  }
];

export const facts: Fact[] = [
  {
    id: 'name',
    group: 'org',
    label: '정식 명칭',
    value: '삼성전자공과대학교(SSIT, Samsung Institute of Technology)',
    basis: '2026년',
    status: 'confirmed',
    sources: ['samsung-2026'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'operator',
    group: 'org',
    label: '운영',
    value: '삼성전자',
    short: '삼성전자',
    basis: '2026년',
    status: 'confirmed',
    sources: ['samsung-2026'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'history',
    group: 'org',
    label: '연혁',
    value: '1989년 반도체 사내 기술대학으로 시작해 2001년 정규 대학으로 승인',
    basis: '2026년 회사 설명',
    status: 'confirmed',
    sources: ['samsung-2026'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'system',
    group: 'org',
    label: '사내대학 제도',
    value: '교육부장관의 인가를 받으면 전문대학 또는 대학 졸업자와 동등한 학력·학위가 인정되는 평생교육시설',
    basis: '2026-12-03 시행 법령',
    status: 'confirmed',
    sources: ['law-32'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'ssit-system',
    group: 'org',
    label: 'SSIT의 인가 근거',
    value: '사내대학 제도에 따라 설치 인가를 받았다는 보도',
    basis: '2004년',
    status: 'press',
    sources: ['imaeil-2004'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'degree',
    group: 'org',
    label: '학부 학위',
    value: '교육부가 인정하는 정규 학사학위',
    short: '정규 학사학위',
    basis: '2022년',
    status: 'past',
    sources: ['newsroom-2022'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'law-change',
    group: 'org',
    label: '제도 변경 예정',
    value: '2027-01-17부터 사내대학 제도에 대학원 형태가 더해짐',
    basis: '2026-05-19 개정',
    status: 'confirmed',
    sources: ['law-32'],
    checkedAt: '2026-12-16',
    note: 'SSIT에 어떤 영향이 있는지는 확인하지 못했습니다.'
  },
  {
    id: 'terms',
    group: 'program',
    label: '학기제',
    value: '1년 3학기',
    short: '1년 3학기',
    basis: '2022년',
    status: 'past',
    sources: ['newsroom-2022'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'law-terms',
    group: 'program',
    label: '법령상 학기',
    value: '매 학년도 2학기 또는 3학기, 학기마다 15주 이상',
    basis: '2026-12-03 시행 법령',
    status: 'confirmed',
    sources: ['decree'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'years-new',
    group: 'program',
    label: '신입생 과정 기간',
    value: '8학기, 약 2년 8개월',
    short: '약 2년 8개월',
    basis: '2022·2024년',
    status: 'past',
    sources: ['newsroom-2022', 'newsroom-2024'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'years-transfer',
    group: 'program',
    label: '편입생 과정 기간',
    value: '5학기, 약 1년 8개월',
    short: '약 1년 8개월',
    basis: '2022·2024년',
    status: 'past',
    sources: ['newsroom-2022', 'newsroom-2024'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'major',
    group: 'program',
    label: '학부 전공',
    value: '반도체공학 전공',
    short: '반도체공학',
    basis: '2022년',
    status: 'past',
    sources: ['newsroom-2022'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'fields',
    group: 'program',
    label: '학사과정 분야',
    value: '공정/설비, 인프라 등 반도체와 디스플레이 분야',
    basis: '2026년',
    status: 'confirmed',
    sources: ['samsung-2026'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'tracks',
    group: 'program',
    label: '트랙',
    value: '공통 필수 과목에 인프라·디스플레이·설비 3개 트랙',
    basis: '2024년 졸업생 설명',
    status: 'past',
    sources: ['newsroom-2024'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'work',
    group: 'program',
    label: '재학 중 근무',
    value: '학업 기간에 현업을 병행하지 않았다는 졸업생 설명',
    short: '졸업생 설명 있음',
    basis: '2024년',
    status: 'past',
    sources: ['newsroom-2024'],
    checkedAt: '2026-12-16',
    note: '모든 재학생에게 같은 기준인지는 확인하지 못했습니다.'
  },
  {
    id: 'campus',
    group: 'program',
    label: '배우는 곳',
    value: '수원 성균관대 캠퍼스와 기흥 캠퍼스',
    short: '수원·기흥',
    basis: '2022년',
    status: 'past',
    sources: ['newsroom-2022'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'tuition-law',
    group: 'program',
    label: '법령상 교육비',
    value: '고용주가 부담하는 것이 원칙',
    short: '고용주 부담 원칙',
    basis: '2026-12-03 시행 법령',
    status: 'confirmed',
    sources: ['law-32', 'decree'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'tuition',
    group: 'program',
    label: 'SSIT 등록금',
    value: '등록금이 없다는 보도',
    basis: '2022년',
    status: 'press',
    sources: ['mt-2022'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'graduate',
    group: 'program',
    label: '사내 기술대학원',
    value: '성균관대 반도체디스플레이공학과와 DMC공학과',
    short: '성균관대 2개 학과',
    basis: '2026년',
    status: 'confirmed',
    sources: ['samsung-2026'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'graduate-degree',
    group: 'program',
    label: '대학원 학위',
    value: '성균관대 학위를 받는다는 보도',
    basis: '2025년',
    status: 'press',
    sources: ['dnews-2025'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'law-who',
    group: 'admission',
    label: '법령상 입학 대상',
    value: '해당 사업장의 종업원, 그 사업장에서 일하는 다른 업체의 종업원, 하도급·협력업체의 종업원 등',
    basis: '2026-12-03 시행 법령',
    status: 'confirmed',
    sources: ['law-32'],
    checkedAt: '2026-12-16',
    note: '법이 허용하는 범위이며 SSIT가 실제로 받는 범위와 다를 수 있습니다.'
  },
  {
    id: 'law-education',
    group: 'admission',
    label: '법령상 최소 학력',
    value: '고등학교 졸업 또는 동등 학력. 2년제 학사학위과정은 전문대학 졸업 또는 동등 학력',
    short: '고졸 이상',
    basis: '2026-12-03 시행 법령',
    status: 'confirmed',
    sources: ['decree'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'target-press',
    group: 'admission',
    label: '학사과정 대상',
    value: '고졸·전문대졸 사원이라는 보도',
    basis: '2022년',
    status: 'press',
    sources: ['mt-2022'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'frequency',
    group: 'admission',
    label: '신입생 모집 횟수',
    value: '매년 1회',
    short: '매년 1회',
    basis: '2022년',
    status: 'past',
    sources: ['newsroom-2022'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'exam',
    group: 'admission',
    label: '전형 요소',
    value: '입학 시험과 면접',
    short: '시험과 면접',
    basis: '2023년 졸업생 글',
    status: 'past',
    sources: ['newsroom-2023'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'studied',
    group: 'admission',
    label: '졸업생이 준비한 과목',
    value: '고등학교 수학·물리·화학을 다시 공부했다는 졸업생 설명',
    short: '졸업생 설명 있음',
    basis: '2023년',
    status: 'past',
    sources: ['newsroom-2023'],
    checkedAt: '2026-12-16'
  },
  {
    id: 'past-recommend',
    group: 'admission',
    label: '예전의 부서장 추천',
    value: '부서장 추천이 필요하다는 보도',
    basis: '2011년',
    status: 'press',
    sources: ['edaily-2011'],
    checkedAt: '2026-12-16',
    note: '지금도 그런지는 확인하지 못했습니다.'
  },
  {
    id: 'past-prep',
    group: 'admission',
    label: '예전의 예비 과정',
    value: '약 3개월(2007년 보도), 12주와 최종평가(2011년 보도)',
    basis: '2007·2011년',
    status: 'press',
    sources: ['etnews-2007', 'edaily-2011'],
    checkedAt: '2026-12-16',
    note: '지금도 그런지는 확인하지 못했습니다.'
  },
  {
    id: 'subjects',
    group: 'admission',
    label: '현행 필기 과목',
    value: null,
    basis: null,
    status: 'pending',
    sources: [],
    checkedAt: '2026-12-16',
    note: '공식 과목표를 공개 자료에서 찾지 못했습니다.'
  },
  {
    id: 'requirements',
    group: 'admission',
    label: '근속 연수, 직급, 소속 부문 요건',
    value: null,
    basis: null,
    status: 'pending',
    sources: [],
    checkedAt: '2026-12-16'
  },
  {
    id: 'schedule',
    group: 'admission',
    label: '올해 전형 일정',
    value: null,
    basis: null,
    status: 'pending',
    sources: [],
    checkedAt: '2026-12-16'
  },
  {
    id: 'quota',
    group: 'admission',
    label: '모집 인원',
    value: null,
    basis: null,
    status: 'pending',
    sources: [],
    checkedAt: '2026-12-16'
  },
  {
    id: 'transfer-rule',
    group: 'admission',
    label: '편입 지원 자격',
    value: null,
    basis: null,
    status: 'pending',
    sources: [],
    checkedAt: '2026-12-16'
  }
];
