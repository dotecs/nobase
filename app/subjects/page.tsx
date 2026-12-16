import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { FiArrowLeft, FiGrid } from 'react-icons/fi';
import { SUBJECT_PANELS } from '@/lib/learn/subjects';
import { getPrograms } from '@/lib/programs';
import styles from './subjects.module.css';

export const metadata:Metadata={title:'전체 과목',description:'수학 기초부터 공학수학까지, 여덟 과목을 만나보세요.'};

export const revalidate=300;

// 환승수학의 하위 페이지. 강좌가 공개되기 전에는 상위 페이지가 404이므로 돌아가기 링크를 숨긴다.
async function transferMathHref(){
 try{return (await getPrograms()).find(program=>program.slug==='transfer-math')?.href??null;}
 catch{return null;}
}

export default async function SubjectsPage(){
 const parentHref=await transferMathHref();
 return <>
  <nav className={styles.rail} aria-label="과목 탐색">
   <Link href="/" className={styles.navLink} aria-label="노베이스 홈"><Image src="/brand/symbol.svg" alt="" width={22} height={29} className={styles.homeSymbol} priority/><span className={styles.tooltip}>홈</span></Link>
   <span className={styles.navDivider} aria-hidden="true"/>
   {parentHref&&<Link href={parentHref} className={styles.navLink} aria-label="환승수학으로 돌아가기"><FiArrowLeft aria-hidden="true"/><span className={styles.tooltip}>환승수학</span></Link>}
   <Link href="/subjects" className={styles.navLink} aria-label="전체 과목" aria-current="page"><FiGrid aria-hidden="true"/><span className={styles.tooltip}>전체 과목</span></Link>
  </nav>
  <main className={styles.wall} aria-label="전체 과목">
  <h1 className={styles.srOnly}>전체 과목</h1>
  {SUBJECT_PANELS.map((panel,index)=><Link key={panel.id} href={'/subjects/'+panel.id} className={styles.panel} style={panel.style} aria-label={panel.title+' 과목 보기'} data-subject={panel.id} prefetch={false}>
   <Image src={panel.cover.src} alt="" unoptimized fill priority={index<4} sizes="52vw" className={styles.image}/>
   <span className={styles.shade} aria-hidden="true"/>
   <h2 className={styles.title}>{panel.title}</h2>
  </Link>)}
 </main></>;
}
