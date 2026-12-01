import Link from 'next/link';
import { FaArrowRight } from 'react-icons/fa';
import CourseThumbnail from './CourseThumbnail';
import styles from './CourseCard.module.css';

export type CourseProgressStatus = 'not_started' | 'in_progress' | 'completed';

/** 완료 강의가 하나라도 있으면 0%로, 남은 강의가 있으면 100%로 보이지 않게 반올림한다. */
export function getCourseProgress(completedLessons: number, totalLessons: number): {
  percent: number;
  status: CourseProgressStatus;
} {
  if (totalLessons <= 0 || completedLessons <= 0) return { percent: 0, status: 'not_started' };
  if (completedLessons >= totalLessons) return { percent: 100, status: 'completed' };
  const rounded = Math.round((completedLessons / totalLessons) * 100);
  return { percent: Math.min(99, Math.max(1, rounded)), status: 'in_progress' };
}

const STATUS_LABEL: Record<CourseProgressStatus, string> = {
  not_started: '시작 전',
  in_progress: '학습 중',
  completed: '완료',
};

const ACTION_LABEL: Record<CourseProgressStatus, string> = {
  not_started: '학습 시작하기',
  in_progress: '이어서 학습하기',
  completed: '다시 보기',
};

interface CourseCardProps {
  courseId: string;
  cohortId: string;
  courseTitle: string;
  cohortTitle?: string | null;
  description?: string | null;
  thumbnailUrl?: string | null;
  totalLessons: number;
  completedLessons: number;
}

export default function CourseCard({
  courseId,
  cohortId,
  courseTitle,
  cohortTitle,
  description,
  thumbnailUrl,
  totalLessons,
  completedLessons,
}: CourseCardProps) {
  const { percent, status } = getCourseProgress(completedLessons, totalLessons);
  const courseUrl = `/courses/${courseId}/cohorts/${cohortId}`;
  const cohort = cohortTitle?.trim();
  const summary = description?.trim();

  return (
    <article className={styles.card}>
      {/* 같은 목적지로 가는 링크가 제목·버튼에 있으므로 썸네일 링크는 탭 순서에서 뺀다. */}
      <Link href={courseUrl} tabIndex={-1} aria-hidden="true" className={styles.thumbnailLink}>
        <CourseThumbnail url={thumbnailUrl} />
      </Link>

      <div className={styles.body}>
        <div className={styles.meta}>
          {cohort && (
            <span className={styles.cohortBadge} title={cohort}>{cohort}</span>
          )}
          <span className={`${styles.statusBadge} ${styles[status]}`}>{STATUS_LABEL[status]}</span>
        </div>

        <h3 className={styles.title} title={courseTitle}>
          <Link href={courseUrl} className={styles.titleLink}>{courseTitle}</Link>
        </h3>

        {/* 설명이 없어도 두 줄 자리를 유지해 같은 행의 진도 영역이 같은 위치에서 시작한다. */}
        <p className={styles.description} aria-hidden={summary ? undefined : true}>{summary}</p>

        <div className={styles.footer}>
          <div
            className={styles.progressBar}
            role="progressbar"
            aria-label={`${courseTitle} 강좌 진도`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-valuetext={`${totalLessons}강 중 ${completedLessons}강 완료, ${percent}%`}
          >
            <div
              className={styles.progressFill}
              data-empty={percent === 0 ? 'true' : undefined}
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className={styles.progressRow} aria-hidden="true">
            <span>{completedLessons} / {totalLessons}강 완료</span>
            <span className={styles.progressPercent}>{percent}%</span>
          </div>

          <Link
            href={courseUrl}
            className={`${styles.action} ${status === 'not_started' ? styles.actionOutline : ''}`}
            aria-label={`${courseTitle} ${ACTION_LABEL[status]}`}
          >
            {ACTION_LABEL[status]} <FaArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
