import Link from 'next/link';
import { FaArrowRight, FaBullhorn, FaChevronRight, FaInbox, FaRegCalendarAlt, FaRegClock } from 'react-icons/fa';
import { getCourseProgress } from '@/components/CourseCard/CourseCard';
import { bookingContent } from '@/content/booking';
import DashboardCourses, { type DashboardCourse } from './DashboardCourses';
import styles from './dashboard.module.css';

const RING_RADIUS = 52;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

const DAY_MS = 24 * 60 * 60 * 1000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 마지막 학습일을 한국 시간 날짜 기준으로 '오늘 / 어제 / N일 전 / M월 D일'로 표현한다. */
function formatLastStudied(iso: string, now = Date.now()): string | null {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return null;
  const dayOf = (ms: number) => Math.floor((ms + KST_OFFSET_MS) / DAY_MS);
  const days = dayOf(now) - dayOf(time);
  if (days <= 0) return '오늘';
  if (days === 1) return '어제';
  if (days < 7) return `${days}일 전`;
  const date = new Date(time + KST_OFFSET_MS);
  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
}

/** 대시보드 본문. 데이터 조회는 page.tsx가 맡고 여기서는 표시만 한다. */
export default function DashboardView({ displayName, canBook, courses, continueCourse, lastStudiedAt = null }: {
  displayName: string;
  canBook: boolean;
  courses: DashboardCourse[];
  /** 이어서 학습할 강좌. 모든 강좌를 완료했으면 null. */
  continueCourse: DashboardCourse | null;
  /** continueCourse가 '가장 최근에 학습한 강좌'여서 골라진 경우 그 마지막 학습 시각. */
  lastStudiedAt?: string | null;
}) {
  const continueProgress = continueCourse
    ? getCourseProgress(continueCourse.completedLessons, continueCourse.totalLessons)
    : null;
  const continueLabel = continueProgress?.status === 'not_started' ? '학습 시작하기' : '이어서 학습하기';
  // 이 강좌가 상단에 나온 이유를 학습자에게 그대로 알려 준다.
  const lastStudied = lastStudiedAt ? formatLastStudied(lastStudiedAt) : null;
  const continueReason = lastStudied
    ? `가장 최근에 학습한 강좌 · ${lastStudied}`
    : continueProgress?.status === 'not_started'
      ? '아직 시작하지 않은 강좌'
      : '학습 중인 강좌';

  // 전체 학습 진도: 수강 중인 모든 강좌의 강의를 합쳐서 계산 (개별 강좌 진도와 구분).
  const totalLessonsAll = courses.reduce((sum, course) => sum + course.totalLessons, 0);
  const completedLessonsAll = courses.reduce((sum, course) => sum + course.completedLessons, 0);
  const overall = getCourseProgress(completedLessonsAll, totalLessonsAll);


  return (
    <main className={styles.main}>
      <div className={styles.greeting}>
        <div className={styles.greetingText}>
          <h1 className={styles.greetingTitle}>{displayName}님, 오늘도 한 걸음 더.</h1>
          <p className={styles.greetingSubtitle}>작은 학습이 모여, 큰 변화를 만듭니다.</p>
        </div>
        {canBook && (
          <Link href={bookingContent.path} className={styles.bookingButton}>
            <FaRegCalendarAlt aria-hidden="true" /> {bookingContent.button}
          </Link>
        )}
      </div>

      {courses.length > 0 ? (
        <>
          <div className={styles.topRow}>
            {continueCourse && continueProgress ? (
              <section className={styles.hero} aria-labelledby="continue-title">
                <svg className={styles.heroArt} viewBox="0 0 400 280" aria-hidden="true" focusable="false">
                  <ellipse cx="250" cy="140" rx="170" ry="70" transform="rotate(-18 250 140)" />
                  <ellipse cx="250" cy="140" rx="120" ry="120" />
                  <ellipse cx="250" cy="140" rx="60" ry="150" transform="rotate(32 250 140)" />
                  <line x1="250" y1="0" x2="250" y2="280" />
                  <circle className={styles.heroArtDot} cx="250" cy="140" r="18" />
                  <circle className={styles.heroArtDot} cx="92" cy="88" r="5" />
                  <circle className={styles.heroArtDot} cx="370" cy="226" r="5" />
                </svg>
                <div className={styles.heroBody}>
                  <p className={styles.heroReason}><FaRegClock aria-hidden="true" /> {continueReason}</p>
                  <h2 id="continue-title" className={styles.heroTitle}>{continueCourse.courseTitle}</h2>
                  {continueCourse.cohortTitle && <p className={styles.heroCohort}>{continueCourse.cohortTitle}</p>}
                  <div className={styles.heroProgress}>
                    <div className={styles.heroProgressRow} aria-hidden="true">
                      <span>이 강좌 {continueCourse.completedLessons} / {continueCourse.totalLessons}강 완료</span>
                      <span>{continueProgress.percent}%</span>
                    </div>
                    <div
                      className={styles.heroBar}
                      role="progressbar"
                      aria-label={`${continueCourse.courseTitle} 강좌 진도`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={continueProgress.percent}
                      aria-valuetext={`${continueCourse.totalLessons}강 중 ${continueCourse.completedLessons}강 완료, ${continueProgress.percent}%`}
                    >
                      <div
                        className={styles.heroBarFill}
                        data-empty={continueProgress.percent === 0 ? 'true' : undefined}
                        style={{ width: `${continueProgress.percent}%` }}
                      />
                    </div>
                  </div>
                  <Link
                    href={`/courses/${continueCourse.courseId}/cohorts/${continueCourse.cohortId}`}
                    className={styles.heroButton}
                  >
                    {continueLabel} <FaArrowRight aria-hidden="true" />
                  </Link>
                </div>
              </section>
            ) : (
              <section className={styles.hero} aria-labelledby="continue-title">
                <div className={styles.heroBody}>
                  <p className={styles.heroEyebrow}>학습 완료</p>
                  <h2 id="continue-title" className={styles.heroTitle}>수강 중인 강좌를 모두 완료했어요</h2>
                  <Link href="/courses" className={styles.heroButton}>
                    강좌 둘러보기 <FaArrowRight aria-hidden="true" />
                  </Link>
                </div>
              </section>
            )}

            <section className={styles.stats} aria-labelledby="stats-title">
              <h2 id="stats-title" className={styles.panelTitle}>나의 학습 현황</h2>
              <div className={styles.statsBody}>
                <dl className={styles.statsList}>
                  <div className={styles.statsItem}>
                    <dt>수강 중인 강좌</dt>
                    <dd>{courses.length}</dd>
                  </div>
                  <div className={styles.statsItem}>
                    <dt>완료한 강의</dt>
                    <dd>{completedLessonsAll}<span className={styles.statsTotal}> / {totalLessonsAll}</span></dd>
                  </div>
                </dl>
                <div
                  className={styles.ring}
                  role="img"
                  aria-label={`전체 학습 진도 ${overall.percent}%, 전체 ${totalLessonsAll}강 중 ${completedLessonsAll}강 완료`}
                >
                  <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
                    <circle className={styles.ringTrack} cx="60" cy="60" r={RING_RADIUS} />
                    {overall.percent > 0 && (
                      <circle
                        className={styles.ringValue}
                        cx="60"
                        cy="60"
                        r={RING_RADIUS}
                        strokeDasharray={`${(RING_LENGTH * overall.percent) / 100} ${RING_LENGTH}`}
                        transform="rotate(-90 60 60)"
                      />
                    )}
                  </svg>
                  <div className={styles.ringLabel} aria-hidden="true">
                    <strong>{overall.percent}%</strong>
                    <span>전체 진도</span>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className={styles.contentRow}>
            <DashboardCourses courses={courses} />

            <aside className={styles.aside} aria-label="도움말과 안내">
              {canBook && (
                <section className={styles.bookingCard} aria-labelledby="booking-title">
                  <h2 id="booking-title" className={styles.panelTitle}>혼자 고민하지 마세요</h2>
                  <p className={styles.bookingText}>막히는 순간, 1:1 실시간 강의로 함께 해결해요.</p>
                  <Link href={bookingContent.path} className={styles.primaryLink}>
                    {bookingContent.button} <FaArrowRight aria-hidden="true" />
                  </Link>
                </section>
              )}
              <nav className={styles.linkList} aria-label="바로가기">
                <Link href="/announcements" className={styles.linkItem}>
                  <FaBullhorn aria-hidden="true" className={styles.linkIcon} />
                  <span>공지사항</span>
                  <FaChevronRight aria-hidden="true" className={styles.linkChevron} />
                </Link>
              </nav>
            </aside>
          </div>
        </>
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}><FaInbox aria-hidden="true" /></div>
          <h2 className={styles.emptyTitle}>수강 중인 강좌가 없습니다</h2>
          <p className={styles.emptyDescription}>새로운 강좌를 찾아보세요!</p>
          <Link href="/courses" className={styles.primaryLink}>강좌 둘러보기</Link>
        </div>
      )}
    </main>
  );
}
