import { notFound } from 'next/navigation';
import { ExamSubjectsPage } from '@/components/transferdesk/Crosstab';
import { StructuredData } from '@/components/transferdesk/StructuredData';
import { crosstab } from '@/content/transferdesk/crosstab/meta';
import { loadCrosstab, subjectGroups } from '@/lib/transferdesk/crosstab';
import { breadcrumbStructuredData, pageMetadata } from '@/lib/transferdesk/seo';
import { contentVisible } from '@/lib/transferdesk/settings';

export const metadata = pageMetadata('/exam-subjects', '필기 과목 조합으로 찾기', '수학만 보는 곳, 영어와 수학을 보는 곳처럼 편입 필기 과목 조합별로 학교와 모집단위를 묶었습니다. 지원 전에는 대학의 모집요강을 확인하세요.');
export default function Page() {
  if (!contentVisible(crosstab.status)) notFound();
  const checked = loadCrosstab().sources.map(source => source.checked).sort().at(-1)!;
  return <><StructuredData data={breadcrumbStructuredData([{ name: '학교별 전형', path: '/univ' }, { name: '필기 과목으로 찾기', path: '/exam-subjects' }])}/><ExamSubjectsPage groups={subjectGroups()} checked={checked}/></>;
}
