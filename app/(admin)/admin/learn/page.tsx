import Image from 'next/image';
import Link from 'next/link';
import {runtimeError} from '@/lib/learn/runtime';
import {hubSubjects} from '@/lib/learn/content-hub';
import AdminPageHeader from '../AdminPageHeader';
import {loadContent} from './content';
import styles from './content.module.css';

export const metadata={title:'과목별 콘텐츠',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';

/** 교육 콘텐츠의 첫 화면. 과목 카드에서 담당 교수, 강의 제작 현황, 어셋 준비 상태를 한눈에 보고 과목 상세로 들어간다. */
export default async function ContentHubPage(){
 try{
  const {catalog,atlas,rows}=await loadContent(),subjects=hubSubjects(catalog,atlas,rows),t=catalog.totals;
  return <main className={styles.page}>
   <AdminPageHeader title="과목별 콘텐츠" description={`과목 ${subjects.length}개 · 소단원 ${t.covered}/${t.topics}에 강의 ${t.lessons}개 · 능력 ${atlas.totals.abilities}개`}/>
   <ul className={styles.grid}>{subjects.map(subject=>{
    const ready=subject.assets.filter(asset=>asset.ready).length;
    return <li key={subject.id}>
     <Link href={`/admin/learn/subjects/${subject.id}`} className={styles.card}>
      <div className={styles.cover}>
       {subject.professor?.cover?<Image src={subject.professor.cover} alt="" fill sizes="(max-width: 700px) 100vw, 380px" className={styles.coverImage}/>:<span className={styles.coverEmpty}>커버 없음</span>}
      </div>
      <div className={styles.cardBody}>
       <h2>{subject.title}{subject.optional&&<span className={styles.tag}>선택</span>}</h2>
       <p className={styles.professor}>{subject.professor?`${subject.professor.name} 교수${subject.professor.registered?'':' · 미등록'}`:'담당 교수 없음'}</p>
       <dl className={styles.stats}>
        <div><dt>강의</dt><dd>{subject.lessons}개{subject.drafts>0&&<small> · 초안 {subject.drafts}</small>}</dd></div>
        <div><dt>소단원</dt><dd>{subject.covered}/{subject.topics}</dd></div>
        <div><dt>능력</dt><dd>{subject.taught}/{subject.abilities}</dd></div>
       </dl>
       <progress className={styles.progress} max={subject.topics||1} value={subject.covered} aria-label={`소단원 ${subject.topics}개 중 ${subject.covered}개에 강의가 있습니다`}/>
       {subject.assets.length>0&&<p className={styles.assets}>
        <span className={styles.assetCount}>어셋 {ready}/{subject.assets.length}</span>
        {subject.assets.map(asset=><span key={asset.key} className={asset.ready?styles.chipOn:styles.chip}>{asset.ready?'✓ ':''}{asset.label}</span>)}
       </p>}
      </div>
     </Link>
    </li>;
   })}</ul>
  </main>;
 }catch(error){
  return <main className={styles.page}><AdminPageHeader title="과목별 콘텐츠"/><p role="alert">{runtimeError(error,'admin.contentHub')}</p></main>;
 }
}
