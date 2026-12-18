import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FiArrowUpRight, FiArrowDown } from 'react-icons/fi';
import Header from '@/components/Header/Header';
import SectionNav from '@/components/SectionNav/SectionNav';
import { ChapterRemote } from './ChapterRemote';
import { SubjectSwitcher } from './SubjectSwitcher';
import { getUser,getProfile } from '@/lib/supabase-server';
import type { Profile } from '@/lib/database.types';
import { getCourseNavigation } from '@/lib/course-navigation';
import { getPreviewCourse } from '@/lib/course-preview';
import { SUBJECT_PANELS, subjectPanel } from '@/lib/learn/subjects';
import { professorSubjectIntro } from '@/lib/learn/professors/subject-intros';
import { FREE_GUEST_LESSON_ID } from '@/lib/learn/lessons/free-access';
import { IntroAudio } from './IntroAudio';
import { SubjectJourney } from './SubjectJourney';
import { AbilityRoutes } from './AbilityRoutes';
import abilityData from '@/content/curricula/abilities.json';
import { unitCover } from '@/lib/learn/professors/assets';
import iconData from '@/content/curricula/ability-icons.json';
import styles from './subject.module.css';
const lessonHref=(id:string)=>'/learn/lesson/'+encodeURIComponent(id);
type Props={params:Promise<{subject:string}>};
const guidance:Record<string,{aim:string;audience:string;preparation:string;before:string[]}>={
 basic:{aim:'수와 식에서 함수까지, 다음 수학을 위한 바탕을 만듭니다.',audience:'수학을 다시 시작하거나 식을 다루는 기본기를 정리하고 싶은 분',preparation:'사칙연산을 할 수 있다면 수와 식부터 차근차근 시작할 수 있어요.',before:[]},
 func:{aim:'함수의 식과 그래프를 연결하고, 변화의 모양을 읽습니다.',audience:'여러 함수의 성질을 정리하고 미적분을 준비하는 분',preparation:'방정식, 지수법칙과 함수의 기초를 먼저 익혀두면 좋아요.',before:['basic']},
 alggeo:{aim:'수열과 좌표, 복소수를 통해 대수와 기하를 연결합니다.',audience:'식을 공간의 그림과 연결해서 이해하고 싶은 분',preparation:'식의 계산과 기본함수의 그래프에 익숙하면 좋아요.',before:['basic','func']},
 diff:{aim:'극한에서 출발해 순간의 변화와 함수의 성질을 해석합니다.',audience:'미분의 원리와 계산, 활용을 함께 익히고 싶은 분',preparation:'지수·로그·삼각함수의 성질을 먼저 살펴보세요.',before:['func']},
 integ:{aim:'작은 변화의 합으로 넓이와 부피, 누적되는 양을 구합니다.',audience:'적분법부터 다양한 응용과 급수까지 배우고 싶은 분',preparation:'기본함수의 미분과 미분법을 익힌 뒤 시작하면 좋아요.',before:['diff']},
 linalg:{aim:'행렬과 벡터로 공간과 변환의 구조를 이해합니다.',audience:'연립방정식을 넘어 벡터공간과 선형사상을 배우고 싶은 분',preparation:'방정식과 식의 계산을 편하게 다룰 수 있으면 좋아요.',before:['basic','alggeo']},
 multi:{aim:'여러 변수가 함께 변하는 함수와 공간을 탐구합니다.',audience:'한 변수의 미적분에서 곡면과 벡터장으로 확장하고 싶은 분',preparation:'미분·적분과 벡터의 기초를 먼저 익혀두세요.',before:['diff','integ','linalg']},
 engmath:{aim:'미분방정식과 변환으로 변화하는 현상을 수학으로 표현합니다.',audience:'미분방정식, 라플라스 변환과 푸리에 해석을 배우고 싶은 분',preparation:'미적분과 행렬·연립방정식의 기초가 도움이 돼요.',before:['diff','integ','linalg']},
};
export async function generateMetadata({params}:Props):Promise<Metadata>{const panel=subjectPanel((await params).subject);return{title:panel?.title??'과목을 찾을 수 없습니다'};}
export default async function SubjectPage({params}:Props){
 const panel=subjectPanel((await params).subject);if(!panel)notFound();
 const professor=professorSubjectIntro(panel.professor);if(!professor)notFound();
 const info=guidance[panel.id];
 // 무료로 공개하는 과목은 수학 기초뿐이다.
 const isFree=panel.id==='basic';
 const topicKeys=new Set(panel.subject.units.flatMap(unit=>unit.topics.map(topic=>topic.key)));
 const abilities=abilityData.abilities.filter(ability=>topicKeys.has(ability.topic));
 const icons=new Set<string>(iconData.icons);
 const abilityGroups=panel.subject.units.map(unit=>{const keys=new Set(unit.topics.map(topic=>topic.key));return {id:unit.id,title:unit.title,cover:unitCover(unit.id)??null,abilities:abilities.filter(ability=>keys.has(ability.topic)).map(ability=>({...ability,label:ability.label??ability.text,icon:icons.has(ability.id)?'/learn/abilities/'+ability.id+'.webp':null}))};});
 const [user,profileData]=await Promise.all([getUser(),getProfile()]);
 const profile=profileData as Profile|null;
 return <>
 <Header isLoggedIn={!!user} userName={profile?.name||user?.email} userRole={profile?.role}/>
 <SectionNav sticky={false} overlay {...getCourseNavigation(getPreviewCourse('transfer-math')!)}/>
 <main className={styles.cover}>
  <div className={styles.backdrop} aria-hidden="true"><Image src={panel.cover.src} unoptimized fill priority sizes="100vw" alt="" className={styles.coverImage}/><div className={styles.coverShade}/></div>
  <SubjectSwitcher current={panel.id} subjects={SUBJECT_PANELS.map(item=>({id:item.id,title:item.title,cover:item.cover.src,style:item.style}))}/>
  <div className={styles.coverLayout} id="intro">
   <section className={styles.coverCopy} aria-labelledby="subject-title">
    <p className={styles.kicker}>{professor.name} 교수의</p><h1 id="subject-title">{panel.title}</h1>
    <p className={styles.professorIntro}>{professor.intro}</p>
    <IntroAudio key={panel.id} musicSrc={professor.music}/>
    {isFree&&<div className={styles.coverStart}><Link className={styles.enter} href={lessonHref(FREE_GUEST_LESSON_ID)}>무료 1강 바로 보기<FiArrowUpRight aria-hidden="true"/></Link></div>}
    <a className={styles.scrollCue} href="#overview">이 수업의 여정<FiArrowDown aria-hidden="true"/></a>
   </section>
   <figure className={styles.portraitCard}><div className={styles.portraitImage}><Image src={professor.portrait} alt={professor.name+' 교수'} unoptimized fill priority sizes="(max-width: 600px) 116px, 320px"/></div><figcaption><span>담당 교수</span><strong>{professor.name}</strong></figcaption></figure>
  </div>
  <ChapterRemote items={[{id:'intro',label:'교수 소개'},{id:'overview',label:'수업 소개'},{id:'abilities',label:'능력과 학습 루트'},{id:'enrollment',label:isFree?'무료 강의':'수강 안내'}]}/>
  <SubjectJourney>
   <section id="overview" data-scene className={styles.scene} aria-labelledby="overview-title"><div className={styles.sceneContent}>
    <p className={styles.kicker}>01 / ABOUT THE COURSE</p><h2 id="overview-title">{info.aim}</h2>
    <div className={styles.facts}><span><strong>{panel.subject.units.length}</strong>개 단원</span><span><strong>{abilities.length}</strong>개 능력 단위</span></div>
    <div className={styles.readiness}><h3>이런 분께</h3><p>{info.audience}</p><h3>시작하기 전에</h3><p>{info.preparation}</p>
    {info.before.length>0&&<div className={styles.prerequisites}>{info.before.map(id=><Link key={id} href={'/subjects/'+id}>{subjectPanel(id)?.title}<FiArrowUpRight aria-hidden="true"/></Link>)}</div>}</div>
   </div></section>
   <section id="abilities" data-scene className={`${styles.scene} ${styles.abilityScene}`} aria-labelledby="abilities-title"><div className={styles.sceneContent}>
    <div className={styles.atlasHeading}><p className={styles.kicker}>02 / 능력 지도</p><h2 id="abilities-title">나에게 맞는 학습 루트</h2></div>
    <AbilityRoutes groups={abilityGroups} subject={panel.id}/>
   </div></section>
   <section id="enrollment" data-scene className={styles.scene} aria-labelledby="enrollment-title"><div className={styles.sceneContent}>
    <p className={styles.kicker}>03 / YOUR NEXT STEP</p><h2 id="enrollment-title">{isFree?'첫 수업에서 만나요.':'다음 배움을 준비합니다.'}</h2>
    <p className={styles.sectionLead}>{isFree?'무료 강의에서 설명과 수업의 흐름을 먼저 경험해 보세요.':'지금은 과목의 학습 범위를 먼저 살펴볼 수 있어요. 강의 공개 일정은 준비 중입니다.'}</p>
    {isFree&&<Link className={styles.enter} href={lessonHref(FREE_GUEST_LESSON_ID)}>무료 1강 바로 보기<FiArrowUpRight aria-hidden="true"/></Link>}
    <p className={styles.availability}>전체 강의 수·학습 시간과 수강 조건은 확정 후 안내합니다.</p>
    <Link className={styles.returnLink} href="/subjects">다른 과목 둘러보기<FiArrowUpRight aria-hidden="true"/></Link>
   </div></section>
  </SubjectJourney>
 </main></>;
}




