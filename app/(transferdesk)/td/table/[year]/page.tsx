import { notFound } from 'next/navigation';
import { MajorTablePage } from '@/components/transferdesk/MajorTable';
import { StructuredData } from '@/components/transferdesk/StructuredData';
import { majorTable } from '@/content/transferdesk/crosstab/meta';
import { crossTable, crossYears } from '@/lib/transferdesk/majors';
import { breadcrumbStructuredData, pageMetadata } from '@/lib/transferdesk/seo';
import { contentVisible } from '@/lib/transferdesk/settings';

// 가장 최근 학년도는 /table이 보여 준다. 여기는 지난 학년도만 만든다.
const past = () => crossYears().slice(1);
export const dynamicParams = false;
export function generateStaticParams() { return contentVisible(majorTable.status) ? past().map(year => ({ year })) : []; }
export async function generateMetadata({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  return past().includes(year) ? pageMetadata(`/table/${year}`, `${year}학년도 대학 × 학과 편입 모집인원`, `${year}학년도 편입학 모집요강의 모집인원과 대학이 공개한 경쟁률을 대학과 학과로 나눈 교차표입니다.`) : {};
}
export default async function Page({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  if (!past().includes(year) || !contentVisible(majorTable.status)) notFound();
  return <><StructuredData data={breadcrumbStructuredData([{ name: '교차표', path: '/table' }, { name: `${year}학년도`, path: `/table/${year}` }])}/><MajorTablePage table={crossTable(year)}/></>;
}
