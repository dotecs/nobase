/**
 * 학과 묶음: 대학마다 이름이 다른 모집단위를 교차표의 한 줄로 모으는 기준.
 * 환승안내소가 이름을 보고 정한 것이고, 대학이나 교육부의 분류가 아니다.
 * 위에서부터 처음 맞는 규칙 하나에만 들어간다. 맞는 규칙이 없으면 '그 밖'이다.
 */
import { schools, type School } from '@/content/transferdesk/crosstab/meta';
import { isTotal, loadCrosstab, unitKey, type Admission, type Competition, type Quota } from './crosstab';

export type MajorGroup = { id: string; area: string; label: string };
type Rule = MajorGroup & { test: RegExp };

export const AREAS = ['공학', '자연과학', '인문', '사회·상경', '교육', '의약·보건', '생활과학', '예술·체육', '그 밖'] as const;
export const OTHER: MajorGroup = { id: 'other', area: '그 밖', label: '자유전공·융합·그 밖' };

// 맞춰 보는 순서. 화면에 보이는 순서는 ORDER가 정한다.
const RULES: Rule[] = [
  { id: 'math-edu', area: '교육', label: '수학교육', test: /수학교육/ },
  { id: 'edu', area: '교육', label: '교육(수학교육 제외)', test: /교육/ },
  { id: 'sports', area: '예술·체육', label: '체육·스포츠', test: /스포츠|체육|골프|태권도/ },
  { id: 'medicine', area: '의약·보건', label: '의학·치의학·한의학·수의학', test: /의과대학|^의학과|치의학|한의학|수의학/ },
  { id: 'pharmacy', area: '의약·보건', label: '약학', test: /약학|약과학|제약/ },
  { id: 'nursing', area: '의약·보건', label: '간호', test: /간호/ },
  { id: 'health', area: '의약·보건', label: '보건·재활', test: /보건정책|보건환경|환경보건|바이오헬스|융합보건|방사선|안경광학|응급구조|작업치료|물리치료|치위생|임상병리|재활|운동처방/ },
  { id: 'hospitality', area: '사회·상경', label: '관광·호텔·외식', test: /조리|호텔|외식|Hospitality|컨벤션|관광/ },
  { id: 'clothing', area: '생활과학', label: '의류·의상', test: /의류|의상|패션/ },
  { id: 'living', area: '생활과학', label: '주거·실내건축·아동·소비자', test: /아동|소비자|주거|실내건축|실내환경|가정|생활디자인|리빙디자인/ },
  { id: 'landscape', area: '자연과학', label: '조경·산림·원예', test: /조경|원예|산림|목재/ },
  { id: 'mechanical', area: '공학', label: '기계·자동차·항공', test: /기계|자동차|항공|로봇|운행체|모빌리티|메카트로닉스|조선|해양융합공학|우주공학/ },
  { id: 'industrial', area: '공학', label: '산업공학', test: /산업공학|산업경영|산업데이터|산업시스템공학|스마트팩토리|시스템경영공학|기술경영/ },
  { id: 'safety', area: '공학', label: '소방·방재·안전', test: /소방|방재|안전공학/ },
  { id: 'performing', area: '예술·체육', label: '음악·공연·영상', test: /음악|성악|작곡|피아노|관현악|기악|국악|뮤직|무용|연극|영화|연기|공연|전통예술|뮤지컬|^영상|예술문화영상/ },
  { id: 'design', area: '예술·체육', label: '디자인·미술', test: /디자인|미술|도예|조형|회화|서양화|동양화|한국화|조소|서예|FineArts|애니메이션|예술공학|디지털콘텐츠/ },
  { id: 'media', area: '사회·상경', label: '미디어·언론·광고', test: /미디어|언론|신문방송|광고홍보|^커뮤니케이션/ },
  { id: 'architecture', area: '공학', label: '건축', test: /건축/ },
  { id: 'earth', area: '자연과학', label: '지구·대기·천문', test: /지구|지질|대기과학|대기환경|해양학|해양과학|천문|우주과학/ },
  { id: 'civil', area: '공학', label: '토목·건설·도시·교통', test: /건설|토목|사회기반|사회환경|사회인프라|스마트인프라|스마트시티|도시공학|도시시스템|교통|공간정보/ },
  { id: 'real-estate', area: '사회·상경', label: '부동산·지리', test: /부동산|지리학|도시사회/ },
  { id: 'environment', area: '공학', label: '환경', test: /환경공학|환경학|환경생태|자원환경|환경융합|에코환경/ },
  { id: 'chemical-eng', area: '공학', label: '화학공학', test: /화학공학|화공|화장품공학/ },
  { id: 'energy', area: '공학', label: '에너지·원자력', test: /에너지|원자력|원자핵|배터리/ },
  { id: 'biomedical', area: '공학', label: '의공학·바이오메디컬', test: /바이오메디컬|의공학|생체공학|의생명|바이오메카|의과학/ },
  { id: 'materials', area: '공학', label: '신소재·재료', test: /신소재|재료|소재|나노|고분자|섬유시스템/ },
  { id: 'computer', area: '공학', label: '컴퓨터·소프트웨어·인공지능', test: /컴퓨터|소프트웨어|인공지능|AI|데이터사이언스|데이터과학|빅데이터|정보시스템|스마트보안|산업보안|사이버보안|정보보호|지능정보융합학과/ },
  { id: 'electrical', area: '공학', label: '전기·전자·반도체', test: /전기|전자|반도체|디스플레이|ICT|IT융합|IT응용|정보통신|모바일시스템|지능기전/ },
  { id: 'food', area: '자연과학', label: '식품·영양', test: /식품|식량|영양/ },
  { id: 'animal', area: '자연과학', label: '동물·농업자원', test: /동물|축산|스마트팜|식물|농업|농생명|생약|수산/ },
  { id: 'bio-eng', area: '공학', label: '생명공학', test: /생명공학|생물공학|생명건강|유전|줄기세포|바이오/ },
  { id: 'biology', area: '자연과학', label: '생명과학', test: /생명과학|생물학|생화학|시스템생물|생명시스템|면역/ },
  { id: 'statistics', area: '자연과학', label: '통계', test: /통계|보험계리/ },
  { id: 'math', area: '자연과학', label: '수학', test: /수학|수리과학/ },
  { id: 'physics', area: '자연과학', label: '물리', test: /물리/ },
  { id: 'chemistry', area: '자연과학', label: '화학', test: /(?<!문)화학/ },
  { id: 'korean', area: '인문', label: '국어국문·문예창작', test: /국어국문|한국어|한국언어|문예창작/ },
  { id: 'english', area: '인문', label: '영어영문', test: /영어|영문|영미/ },
  { id: 'chinese', area: '인문', label: '중국어·중문', test: /중어|중국/ },
  { id: 'german', area: '인문', label: '독일어', test: /독어|독일어|독일언어|독일학/ },
  { id: 'japanese', area: '인문', label: '일본어', test: /일본어|일어|일본학|일본언어/ },
  { id: 'french', area: '인문', label: '프랑스어', test: /불어|프랑스어|프랑스언어|프랑스학/ },
  { id: 'languages', area: '인문', label: '그 밖의 어문', test: /노어|러시아|서어|스페인|포르투갈|몽골|중동학|베트남|아시아언어|언어정보|어문학|유럽문화|한문학|글로벌커뮤니케이션/ },
  { id: 'history', area: '인문', label: '사학', test: /사학|역사|국사/ },
  { id: 'philosophy', area: '인문', label: '철학', test: /철학/ },
  { id: 'humanities', area: '인문', label: '그 밖의 인문', test: /종교|신학|불교|기독교|유학동양|고고|다문화|문화인류|문화콘텐츠/ },
  { id: 'library', area: '사회·상경', label: '문헌정보', test: /문헌정보/ },
  { id: 'psychology', area: '사회·상경', label: '심리·상담', test: /심리|상담/ },
  { id: 'welfare', area: '사회·상경', label: '사회복지', test: /사회복지/ },
  { id: 'sociology', area: '사회·상경', label: '사회학', test: /사회학/ },
  { id: 'trade', area: '사회·상경', label: '무역·물류', test: /무역|물류|통상|글로벌비즈니스/ },
  { id: 'economics', area: '사회·상경', label: '경제', test: /경제/ },
  { id: 'business', area: '사회·상경', label: '경영·회계·세무', test: /경영|회계(?!열)|세무|파이낸스|금융|벤처|비즈니스/ },
  { id: 'law', area: '사회·상경', label: '법', test: /법학/ },
  { id: 'public', area: '사회·상경', label: '행정·정책', test: /행정|정책|공공인재/ },
  { id: 'politics', area: '사회·상경', label: '정치외교·국제', test: /정치|국제/ },
];
const ORDER = [
  'mechanical', 'electrical', 'computer', 'chemical-eng', 'materials', 'architecture', 'civil', 'environment', 'industrial', 'safety', 'energy', 'biomedical', 'bio-eng',
  'math', 'statistics', 'physics', 'chemistry', 'biology', 'earth', 'food', 'animal', 'landscape',
  'korean', 'english', 'chinese', 'japanese', 'german', 'french', 'languages', 'history', 'philosophy', 'humanities',
  'business', 'economics', 'trade', 'public', 'politics', 'law', 'sociology', 'psychology', 'welfare', 'media', 'library', 'real-estate', 'hospitality',
  'math-edu', 'edu', 'medicine', 'pharmacy', 'nursing', 'health', 'clothing', 'living', 'design', 'performing', 'sports',
];
export const MAJOR_GROUPS: MajorGroup[] = [...ORDER.map(id => { const rule = RULES.find(item => item.id === id)!; return { id: rule.id, area: rule.area, label: rule.label }; }), OTHER];

const match = (text: string) => RULES.find(rule => rule.test.test(text));
/**
 * 모집단위 이름 → 학과 묶음. "○○학부 △△전공", "○○학부(△△)"처럼 전공이 따로 적혀 있으면 전공 이름을 먼저 본다.
 */
export function majorOf(unit: string): MajorGroup {
  const key = unitKey(unit).replace(/^서울캠퍼스자율전공/, '');
  const inner = [...key.matchAll(/\(([^()]+)\)/g)].map(found => found[1]);
  const bare = key.replace(/\(.*$/, '');
  const tail = bare.match(/^.+?(?:학부|학과)(.+(?:전공|학과))$/)?.[1];
  for (const part of [...inner, tail, bare, key]) {
    const rule = part && match(part);
    if (rule) return { id: rule.id, area: rule.area, label: rule.label };
  }
  return OTHER;
}


export type CrossUnit = { campus: string; college: string; unit: string; quota: Partial<Record<Admission, string>>; competition: Partial<Record<Admission, Competition>> };
export type CrossRow = { group: MajorGroup; cells: Record<string, CrossUnit[]> };
export type CrossTable = { year: string; years: string[]; schools: School[]; missing: School[]; multiCampus: Set<string>; competitionSchools: School[]; rows: CrossRow[]; units: number; unmatched: number };

/** 모집인원 자료가 있는 학년도. 최근 해부터. */
export function crossYears(data = loadCrosstab()): string[] {
  return [...new Set(data.quota.map(row => row.year))].sort().reverse();
}
/**
 * 한 학년도의 대학 × 학과 묶음 표. 칸에는 그 대학의 해당 모집단위를 요강 표기대로 모두 적는다.
 * 숫자는 더하지 않는다. 경쟁률은 단과대를 빼고 가운뎃점·공백을 지운 이름으로 모집인원 줄에 붙인다.
 */
export function crossTable(year: string, data = loadCrosstab()): CrossTable {
  const quota = data.quota.filter(row => row.year === year && !isTotal(row.unit));
  const competition = data.competition.filter(row => row.year === year && !isTotal(row.unit));
  const present = schools.filter(school => quota.some(row => row.school === school.name));
  const units = new Map<string, CrossUnit & { school: string }>();
  const clash = new Map<string, Set<string>>();
  const base = (row: Quota | Competition) => `${row.school}|${row.campus}|${unitKey(row.unit)}`;
  for (const row of quota) clash.set(base(row), (clash.get(base(row)) ?? new Set()).add(row.college));
  const keyOf = (row: Quota | Competition) => (clash.get(base(row))?.size ?? 0) > 1 ? `${base(row)}|${unitKey(row.college)}` : base(row);
  const entry = (row: Quota | Competition) => {
    const key = keyOf(row);
    let unit = units.get(key);
    if (!unit) units.set(key, unit = { school: row.school, campus: row.campus, college: row.college, unit: row.unit, quota: {}, competition: {} });
    return unit;
  };
  for (const row of quota) entry(row).quota[row.admission_type] = row.quota;
  // 경쟁률 표의 이름이 모집인원 표의 이름과 이어지지 않으면 짐작해 붙이지 않는다. 그 줄은 이 표에 싣지 않고 학교 페이지의 경쟁률 표에만 둔다.
  let unmatched = 0;
  for (const row of competition) { const unit = units.get(keyOf(row)); if (unit) unit.competition[row.admission_type] = row; else unmatched++; }
  const rows = MAJOR_GROUPS.map(group => ({ group, cells: {} as Record<string, CrossUnit[]> }));
  for (const unit of units.values()) {
    const row = rows.find(item => item.group.id === majorOf(unit.unit).id)!;
    const slug = schools.find(school => school.name === unit.school)!.slug;
    (row.cells[slug] ??= []).push(unit);
  }
  return {
    year, years: crossYears(data), schools: present, missing: schools.filter(school => !present.includes(school)),
    multiCampus: new Set(present.filter(school => new Set(quota.filter(row => row.school === school.name).map(row => row.campus)).size > 1).map(school => school.slug)),
    competitionSchools: present.filter(school => [...units.values()].some(unit => unit.school === school.name && Object.keys(unit.competition).length > 0)),
    rows: rows.filter(row => Object.keys(row.cells).length > 0), units: units.size, unmatched,
  };
}
