import Image from 'next/image';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {runtimeError} from '@/lib/learn/runtime';
import {hubSubjects,subjectCatalog} from '@/lib/learn/content-hub';
import {PACKS,packLessonIds} from '@/lib/learn/lessons/packs';
import {professorCover,shippedBackground} from '@/lib/learn/professors/assets';
import {professorIntroVoice} from '@/lib/learn/professors/audio-assets';
import type {ProfessorRow} from '@/lib/learn/professors/personas';
import type {AtlasSubject} from '@/lib/learn/lessons/ability-atlas';
import AdminPageHeader from '../../../AdminPageHeader';
import {CurriculumTree} from '../../curriculum/CurriculumTree';
import {loadContent} from '../../content';
import styles from '../../content.module.css';

export const metadata={title:'과목 콘텐츠',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';

const TABS=[['assets','교수 어셋'],['lessons','강의'],['abilities','능력']] as const;
type Tab=typeof TABS[number][0];
const ACCESS={free:'무료',enrolled:'수강생'} as const;
const BACKGROUNDS=[['light','가로 · 라이트'],['dark','가로 · 다크'],['portrait_light','세로 · 라이트'],['portrait_dark','세로 · 다크']] as const;

function Asset({title,ready,path,children}:{title:string;ready:boolean;path?:string|null;children?:React.ReactNode}){
 return <section className={styles.asset}>
  <h3>{title}<span className={ready?styles.chipOn:styles.chip}>{ready?'✓ 있음':'없음'}</span></h3>
  {children}
  {path&&<p className={styles.path}><code>{path}</code></p>}
 </section>;
}

function Assets({row}:{row:ProfessorRow}){
 const cover=professorCover(row.id),background=row.background??shippedBackground(row.id),voice=professorIntroVoice(row.id);
 return <>
  <p className={styles.actions}>
   <Link className={styles.button} href={`/admin/learn/professors?p=${row.id}`}>교수 상세에서 수정</Link>
   {background&&<a className={styles.button} href={`/admin/learn/professors/preview?p=${row.id}&theme=light`} target="_blank" rel="noopener">강의실 미리보기</a>}
  </p>
  <div className={styles.assetGrid}>
   <Asset title="강의 커버" ready={!!cover} path={cover?.src}>
    {cover?<Image src={cover.src} width={cover.width} height={cover.height} sizes="(max-width: 700px) 100vw, 420px" alt="" className={styles.wide}/>:<p className={styles.muted}>커버 파일이 없습니다.</p>}
   </Asset>
   <Asset title="초상화" ready={!!row.portrait} path={row.portrait?.src}>
    {row.portrait?<Image src={row.portrait.src} width={row.portrait.width} height={row.portrait.height} sizes="160px" alt={`${row.name} 교수 초상화`} className={styles.portrait}/>:<p className={styles.muted}>등록부에 초상화가 없습니다.</p>}
   </Asset>
   <Asset title="강의실 배경" ready={!!background}>
    {background?<ul className={styles.backgrounds}>{BACKGROUNDS.map(([key,label])=><li key={key}>
     <a href={background[key]} target="_blank" rel="noopener"><Image src={background[key]} width={240} height={135} sizes="200px" alt="" className={styles.thumb}/></a>
     <span>{label}</span>
    </li>)}</ul>:<p className={styles.muted}>배경 파일이 없습니다.</p>}
    {background&&<p className={styles.muted}>{row.background?'등록부에 들어 있어 실제 강의에 나옵니다.':'저장소에만 있습니다. 등록부에 넣어야 실제 강의에 나옵니다.'}</p>}
   </Asset>
   <Asset title="목소리" ready={!!row.voice}>
    <p className={styles.muted}>{row.voice?'ElevenLabs 목소리가 등록부에 연결돼 있습니다.':'목소리가 아직 연결되지 않았습니다. 교수 상세의 목소리 탭에서 넣습니다.'}</p>
   </Asset>
   <Asset title="강의 소개 음성" ready={!!voice} path={voice?.src}>
    {voice?<audio controls preload="none" src={voice.src}/>:<p className={styles.muted}>소개 음성 파일이 없습니다.</p>}
   </Asset>
   <Asset title="인트로 음악" ready={!!row.music} path={row.music?.main}>
    {row.music?<audio controls preload="none" src={row.music.main}/>:<p className={styles.muted}>등록부에 음악이 없습니다.</p>}
   </Asset>
   <Asset title="강의실 배경음악" ready={!!row.music?.bgm} path={row.music?.bgm}>
    {row.music?.bgm?<audio controls preload="none" src={row.music.bgm}/>:<p className={styles.muted}>따로 넣은 곡이 없어 강의 중에도 인트로 음악을 씁니다.</p>}
   </Asset>
  </div>
 </>;
}

function Abilities({subject}:{subject:AtlasSubject}){
 return <>
  <p className={styles.actions}><Link className={styles.button} href={`/admin/learn/abilities?s=${subject.id}&v=all`}>능력 도감에서 열기</Link></p>
  <p className={styles.muted}>능력 {subject.totals.abilities}개 중 {subject.totals.taught}개에 강의가 있고, {subject.totals.icons}개에 아이콘이 있습니다.</p>
  <table className={styles.table}>
   <thead><tr><th>대단원</th><th>능력</th><th>강의 있음</th><th>아이콘</th></tr></thead>
   <tbody>{subject.units.map(unit=>{
    const all=unit.topics.flatMap(topic=>topic.abilities);
    return <tr key={unit.id}><td>{unit.no}. {unit.title}</td><td>{all.length}</td><td>{all.filter(a=>a.lessons.length>0).length}</td><td>{all.filter(a=>a.icon).length}</td></tr>;
   })}</tbody>
  </table>
 </>;
}

export default async function SubjectContentPage({params,searchParams}:{params:Promise<{subjectId:string}>;searchParams:Promise<{tab?:string}>}){
 const [{subjectId},query]=await Promise.all([params,searchParams]);
 let content:Awaited<ReturnType<typeof loadContent>>;
 try{content=await loadContent();}
 catch(error){return <main className={styles.page}><AdminPageHeader title="과목 콘텐츠" back={{href:'/admin/learn',label:'과목별 콘텐츠'}}/><p role="alert">{runtimeError(error,'admin.contentSubject')}</p></main>;}
 const {catalog,atlas,rows}=content;
 const subject=hubSubjects(catalog,atlas,rows).find(entry=>entry.id===subjectId),own=subjectCatalog(catalog,subjectId);
 if(!subject||!own)notFound();
 const row=rows.find(entry=>entry.subject_id===subjectId),atlasSubject=atlas.subjects.find(entry=>entry.id===subjectId);
 const tab:Tab=TABS.some(([id])=>id===query.tab)?query.tab as Tab:'assets';
 const counts:Record<Tab,string>={assets:`${subject.assets.filter(a=>a.ready).length}/${subject.assets.length}`,lessons:String(subject.lessons),abilities:String(subject.abilities)};
 return <main className={styles.page}>
  <AdminPageHeader title={subject.title} description={subject.professor?`${subject.professor.name} 교수${subject.professor.registered?'':' · 미등록'}`:'담당 교수 없음'} back={{href:'/admin/learn',label:'과목별 콘텐츠'}}/>
  <nav className={styles.tabs} aria-label="과목 콘텐츠">{TABS.map(([id,label])=>
   <Link key={id} href={`/admin/learn/subjects/${subjectId}?tab=${id}`} className={tab===id?styles.tabOn:styles.tab} aria-current={tab===id?'page':undefined} scroll={false}>{label}<small>{counts[id]}</small></Link>)}
  </nav>
  {tab==='assets'&&(row?<Assets row={row}/>:<p className={styles.muted}>이 과목에는 담당 교수가 없어 어셋이 없습니다.</p>)}
  {tab==='lessons'&&<>
   <p className={styles.actions}><Link className={styles.button} href="/admin/learn/lessons">시각 레슨에서 음성 만들기</Link><Link className={styles.button} href="/admin/learn/curriculum">전체 커리큘럼</Link></p>
   <p className={styles.muted}>소단원 {subject.covered}/{subject.topics}에 강의 {subject.lessons}개{subject.drafts>0?` · 초안 ${subject.drafts}개`:''}. 강의를 누르면 미리보기가 열립니다.</p>
   <CurriculumTree embedded catalog={own} packs={PACKS.map(pack=>({id:pack.id,title:pack.title,access:ACCESS[pack.access.kind],count:packLessonIds(pack).length}))}/>
  </>}
  {tab==='abilities'&&(atlasSubject?<Abilities subject={atlasSubject}/>:<p className={styles.muted}>이 과목의 능력 자료가 없습니다.</p>)}
 </main>;
}
