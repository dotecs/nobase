import { notFound } from 'next/navigation';
import { UnivIndexPage } from '@/components/transferdesk/Crosstab';
import { StructuredData } from '@/components/transferdesk/StructuredData';
import { crosstab, schools } from '@/content/transferdesk/crosstab/meta';
import { schoolData } from '@/lib/transferdesk/crosstab';
import { breadcrumbStructuredData, pageMetadata } from '@/lib/transferdesk/seo';
import { contentVisible } from '@/lib/transferdesk/settings';

export const metadata = pageMetadata('/univ', '학교별 편입 전형', '대학 편입학 모집요강의 필기 과목, 전형 방식, 공인 성적, 모집인원과 지난 경쟁률을 학교와 모집단위마다 같은 틀로 옮겨 적었습니다.');
export default function Page() {
  if (!contentVisible(crosstab.status)) notFound();
  return <><StructuredData data={breadcrumbStructuredData([{ name: '학교별 전형', path: '/univ' }])}/><UnivIndexPage list={schools.map(school => schoolData(school))}/></>;
}
