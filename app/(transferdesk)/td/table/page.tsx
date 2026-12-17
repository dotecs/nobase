import { notFound } from 'next/navigation';
import { MajorTablePage } from '@/components/transferdesk/MajorTable';
import { StructuredData } from '@/components/transferdesk/StructuredData';
import { majorTable } from '@/content/transferdesk/crosstab/meta';
import { crossTable, crossYears } from '@/lib/transferdesk/majors';
import { breadcrumbStructuredData, pageMetadata } from '@/lib/transferdesk/seo';
import { contentVisible } from '@/lib/transferdesk/settings';

export function generateMetadata() {
  const year = crossYears()[0];
  return pageMetadata('/table', `${year}학년도 대학 × 학과 편입 모집인원`, `${year}학년도 편입학 모집요강의 모집인원을 대학과 학과로 나눈 교차표입니다. 지난 학년도 표와 대학이 공개한 경쟁률도 함께 볼 수 있습니다.`);
}
export default function Page() {
  if (!contentVisible(majorTable.status)) notFound();
  return <><StructuredData data={breadcrumbStructuredData([{ name: '교차표', path: '/table' }])}/><MajorTablePage table={crossTable(crossYears()[0])}/></>;
}
