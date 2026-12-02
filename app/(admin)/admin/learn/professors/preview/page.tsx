import Link from 'next/link';
import {notFound} from 'next/navigation';
import master from '@/content/curricula/master.json';
import {StudioViewer} from '@/components/studio/StudioViewer';
import {studioDemo,studioDemoCourse} from '@/lib/learn/lessons/studio-demo';
import {requireCoach} from '@/lib/learn/runtime';
import {shippedBackground} from '@/lib/learn/professors/assets';
import {professorRows} from '@/lib/learn/professors/personas';
import {professorsDb} from '../server';
import styles from './preview.module.css';

export const metadata={title:'강의실 미리보기',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';

/**
 * 어드민 강의실 미리보기: 데모 강의를 고른 교수의 강의 배경으로 연다. 기록·저장은 하지 않는다.
 * 배경은 등록부(learn_professors.background)가 있으면 그것, 없으면 저장소의 배경 파일(assets.ts)을 쓴다.
 * 학습자 화면은 등록부만 읽으므로, 여기서 보이는 것이 곧 학습자 화면에 나간다는 뜻은 아니다(화면 위 표시로 알린다).
 */
export default async function ProfessorPreviewPage({searchParams}:{searchParams:Promise<{p?:string;theme?:string}>}){
 await requireCoach();
 const query=await searchParams,row=(await professorRows(professorsDb())).find(row=>row.id===query.p);
 if(!row)notFound();
 const background=row.background??shippedBackground(row.id),source=row.background?'등록부 배경':background?'저장소 파일(등록부 미반영)':'배경 없음';
 const subject=(master.subjects as {id:string;title:string}[]).find(subject=>subject.id===row.subject_id)?.title??row.subject_id;
 return <>
  <div className={styles.preview}><StudioViewer key={row.id} lesson={studioDemo} course={studioDemoCourse} referenceLessonId="demo" initialTheme={query.theme==='dark'?'dark':'light'} background={background}/></div>
  <aside className={styles.badge} aria-label="미리보기 정보">
   <span>미리보기 · {subject} · {row.name} · {source}{row.registered?'':' · 미등록 교수'}</span>
   <Link href={`/admin/learn/professors?p=${encodeURIComponent(row.id)}`}>교수진으로</Link>
  </aside>
 </>;
}
