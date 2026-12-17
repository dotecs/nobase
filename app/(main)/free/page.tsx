import Link from 'next/link';
import Header from '@/components/Header/Header';
import SectionNav from '@/components/SectionNav/SectionNav';
import { getCourseNavigation } from '@/lib/course-navigation';
import { getUser, getProfile } from '@/lib/supabase-server';
import type { Profile } from '@/lib/database.types';
import { freePacks, packLessonHref } from '@/lib/learn/lessons/packs';
import { FREE_GUEST_LESSON_ID, FREE_GUEST_COUNT, COACHING_CTA, isGuestLesson } from '@/lib/learn/lessons/free-access';
import { originalMaterials } from '@/lib/learn/lessons/free-materials';
import { loadCurriculum } from '@/lib/learn/lessons/curriculum-server';
import { lessonThumbs } from '@/lib/learn/professors/host';
import { LessonThumbnail } from '@/components/learn/lesson/LessonThumbnail';
import styles from './free.module.css';

export const metadata = { title: '뿌리깊은수학 무료 강의', description: '수 체계부터 함수까지, 수학 기초를 처음부터 다시 쌓는 무료 강의', robots: { index: false, follow: false } };

const lessonHref = (id: string) => packLessonHref(freePacks()[0], id);
const loginHref = '/login?returnTo=' + encodeURIComponent('/free');

export default async function FreeLessonsPage({ searchParams }: { searchParams: Promise<{ textbook?: string }> }) {
  const [user, profileData, materials, query] = await Promise.all([getUser(), getProfile(), originalMaterials(), searchParams]);
  const profile = profileData as Profile | null;
  const curriculum = freePacks()[0];
  // 공개된(검수 완료·게시) 강의만 연다. 조회에 실패하면 목록은 그대로 보여 준다.
  const view = await loadCurriculum(curriculum.id, user?.id ?? null).catch(() => undefined);
  const ready = (id: string) => !view || view.available.includes(id);
  const done = (id: string) => !!view?.completed?.includes(id);
  // 목록의 썸네일(교수 커버 + 굵은 제목). 못 읽으면 그림 없는 기본 썸네일로 그려진다.
  const thumbs = await lessonThumbs(curriculum.chapters.flatMap(chapter => chapter.items.flatMap(item => [item.lesson_id, ...(item.worked ?? []).map(worked => worked.lesson_id)])));
  const thumbnail = (id: string, no: string, title: string) => <LessonThumbnail className={styles.thumb} lessonId={id} title={title} thumb={thumbs[id]} badge={no || undefined} state={!ready(id) ? 'soon' : done(id) ? 'done' : undefined} sizes="136px" />;
  const text = (id: string, title: string) => <span className={styles.text}><span className={styles.name}>{title}</span>{thumbs[id]?.professor && <span className={styles.host}>{thumbs[id].professor}</span>}</span>;
  const items = curriculum.chapters.flatMap(chapter => chapter.items), count = items.length, last = items.at(-1)?.title ?? '';
  const row = (id: string, no: string, title: string, worked = false) => <li key={id} className={styles.row} data-worked={worked}>
    {ready(id)
      ? <Link className={styles.lesson} href={lessonHref(id)}>{thumbnail(id, no, title)}{text(id, title)}{!user && isGuestLesson(id) && <span className={styles.badge}>로그인 없이</span>}</Link>
      : <span className={styles.lesson} aria-disabled="true">{thumbnail(id, no, title)}{text(id, title)}</span>}
  </li>;
  return <div className={styles.page}>
    <Header glassHeader userName={profile?.name || user?.email} isLoggedIn={!!user} userRole={profile?.role} />
    <SectionNav {...getCourseNavigation({ id: 'n-training', slug: 'n-training', title: '뇌지컬 트레이닝' })} />
    <main className={styles.main}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>무료 강의 · 뿌리깊은수학</p>
        <h1 className={styles.title}>수학 기초,<br />처음부터 다시 쌓기</h1>
        <p className={styles.lead}>수 체계부터 {last}까지 {count}강. 화면에 필기가 나타나고 설명이 음성으로 이어지는 강의라, 기초가 없어도 순서대로 따라오면 됩니다.</p>
        <div className={styles.actions}>
          <Link className={styles.primary} href={lessonHref(FREE_GUEST_LESSON_ID)}>1강 바로 보기</Link>
          {!user && <Link className={styles.secondary} href={loginHref}>카카오 로그인하고 전체 보기</Link>}
        </div>
        <p className={styles.note}>{user ? '로그인되어 있어 ' + count + '강을 모두 볼 수 있어요. 본 강의는 자동으로 기록돼요.' : `1~${FREE_GUEST_COUNT}강은 로그인 없이, ${FREE_GUEST_COUNT + 1}강부터는 카카오 로그인 후 무료로 볼 수 있어요.`}</p>
      </section>
      {materials.textbook && <section className={styles.textbook}>
        <div><h2>교재</h2><p>강의와 같은 순서로 정리된 「뿌리깊은수학」 통합본 PDF</p>
          {query.textbook && <p role="alert" className={styles.alert}>교재를 열지 못했어요. 잠시 뒤 다시 시도해 주세요.</p>}</div>
        <a className={styles.secondaryOutline} href="/free/textbook">교재 PDF 받기</a>
      </section>}
      <section className={styles.list} aria-label="강의 목록">
        {curriculum.chapters.map(chapter => <div key={chapter.no} className={styles.chapter}>
          <h2>{String(chapter.no).padStart(2, '0')} {chapter.title}</h2>
          <ol>{chapter.items.flatMap(item => [row(item.lesson_id, item.no + '강', item.title), ...(item.worked ?? []).map(worked => row(worked.lesson_id, '', worked.title, true))])}</ol>
        </div>)}
      </section>
      <section className={styles.cta}>
        <h2>혼자 따라가기 막막하다면</h2>
        <p>어디서 막히는지 진단하고, 막힌 개념부터 다시 잡아 드립니다.</p>
        <a className={styles.primary} href={COACHING_CTA.href} target="_blank" rel="noopener noreferrer">{COACHING_CTA.label}</a>
      </section>
    </main>
  </div>;
}
