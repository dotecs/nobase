import Link from 'next/link';
import { freePacks } from '@/lib/learn/lessons/packs';
import { FREE_GUEST_COUNT, isGuestLesson } from '@/lib/learn/lessons/free-access';
import { loadCurriculum } from '@/lib/learn/lessons/curriculum-server';
import styles from './FreeLessons.module.css';

export const lessonHref = (id: string) => '/learn/lesson/' + encodeURIComponent(id);

/** 과목 소개 페이지 안의 무료 강의 목록. 목차와 공개 여부는 /free와 같은 팩에서 읽는다. */
export async function FreeLessons({ userId }: { userId: string | null }) {
  const pack = freePacks()[0];
  // 조회에 실패하면 목록은 그대로 보여 준다(/free와 같은 규칙).
  const view = await loadCurriculum(pack.id, userId).catch(() => undefined);
  const ready = (id: string) => !view || view.available.includes(id);
  const row = (id: string, no: string, title: string) => <li key={id}>
    {ready(id)
      ? <Link className={styles.lesson} href={lessonHref(id)}><span className={styles.no}>{no}</span><span>{title}</span>{!userId && isGuestLesson(id) && <span className={styles.badge}>로그인 없이</span>}</Link>
      : <span className={styles.lesson} aria-disabled="true"><span className={styles.no}>{no}</span><span>{title}</span><span className={styles.badge}>준비 중</span></span>}
  </li>;
  return <>
    {!userId && <p className={styles.note}>1~{FREE_GUEST_COUNT}강은 로그인 없이, {FREE_GUEST_COUNT + 1}강부터는 카카오 로그인 후 무료로 볼 수 있어요.</p>}
    <div className={styles.list} role="group" aria-label="무료 강의 목록">
      {pack.chapters.map(chapter => <div key={chapter.no} className={styles.chapter}>
        <h3>{chapter.title}</h3>
        <ol>{chapter.items.flatMap(item => [row(item.lesson_id, item.no + '강', item.title), ...(item.worked ?? []).map(worked => row(worked.lesson_id, '', worked.title))])}</ol>
      </div>)}
    </div>
  </>;
}
