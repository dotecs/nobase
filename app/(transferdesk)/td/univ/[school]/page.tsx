import { notFound } from 'next/navigation';
import { UnivPage } from '@/components/transferdesk/Crosstab';
import { StructuredData } from '@/components/transferdesk/StructuredData';
import { crosstab, schools } from '@/content/transferdesk/crosstab/meta';
import { schoolBySlug, schoolData } from '@/lib/transferdesk/crosstab';
import { breadcrumbStructuredData, pageMetadata } from '@/lib/transferdesk/seo';
import { contentVisible } from '@/lib/transferdesk/settings';

export const dynamicParams = false;
export function generateStaticParams() { return contentVisible(crosstab.status) ? schools.map(school => ({ school: school.slug })) : []; }
export async function generateMetadata({ params }: { params: Promise<{ school: string }> }) {
  const school = schoolBySlug((await params).school);
  return school ? pageMetadata(`/univ/${school.slug}`, `${school.name} 편입 전형`, `${school.full} ${crosstab.year}학년도 편입학 모집요강의 모집단위별 필기 과목, 전형 방식, 공인 성적, 모집인원과 지난 경쟁률입니다. 지원 전에는 대학의 모집요강을 확인하세요.`) : {};
}
export default async function Page({ params }: { params: Promise<{ school: string }> }) {
  const school = schoolBySlug((await params).school);
  if (!school || !contentVisible(crosstab.status)) notFound();
  return <><StructuredData data={breadcrumbStructuredData([{ name: '학교별 전형', path: '/univ' }, { name: school.name, path: `/univ/${school.slug}` }])}/><UnivPage data={schoolData(school)}/></>;
}
