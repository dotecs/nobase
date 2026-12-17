import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/Header/Header';
import SectionNav from '@/components/SectionNav/SectionNav';
import { getUser, getProfile } from '@/lib/supabase-server';
import type { Profile } from '@/lib/database.types';
import { getCourseNavigation } from '@/lib/course-navigation';
import { getPreviewCourse } from '@/lib/course-preview';
import { SUBJECT_PANELS } from '@/lib/learn/subjects';
import styles from './subjects.module.css';

export const metadata:Metadata={title:'전체 과목',description:'수학 기초부터 공학수학까지, 여덟 과목을 만나보세요.'};

// 환승수학의 하위 페이지.
export default async function SubjectsPage(){
 const [user,profileData]=await Promise.all([getUser(),getProfile()]);
 const profile=profileData as Profile|null;
 return <>
  <Header isLoggedIn={!!user} userName={profile?.name||user?.email} userRole={profile?.role}/>
  <SectionNav {...getCourseNavigation(getPreviewCourse('transfer-math')!)}/>
  <main className={styles.wall} aria-label="전체 과목">
  <h1 className={styles.srOnly}>전체 과목</h1>
  {SUBJECT_PANELS.map((panel,index)=><Link key={panel.id} href={'/subjects/'+panel.id} className={styles.panel} style={panel.style} aria-label={panel.title+' 과목 보기'} data-subject={panel.id} prefetch={false}>
   <Image src={panel.cover.src} alt="" unoptimized fill priority={index<4} sizes="52vw" className={styles.image}/>
   <span className={styles.shade} aria-hidden="true"/>
   <h2 className={styles.title}>{panel.title}</h2>
  </Link>)}
 </main></>;
}
