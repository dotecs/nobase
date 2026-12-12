'use client';

import { useState } from 'react';
import { CourseCard } from '@/components';
import { getCourseProgress, type CourseProgressStatus } from '@/components/CourseCard/CourseCard';
import styles from './dashboard.module.css';

export interface DashboardCourse {
  enrollmentId: string;
  courseId: string;
  cohortId: string;
  courseTitle: string;
  cohortTitle: string | null;
  description: string | null;
  thumbnailUrl: string | null;
  totalLessons: number;
  completedLessons: number;
}

type Filter = 'all' | CourseProgressStatus;

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'in_progress', label: '학습 중' },
  { id: 'not_started', label: '시작 전' },
  { id: 'completed', label: '완료' },
];

export default function DashboardCourses({ courses }: { courses: DashboardCourse[] }) {
  const [filter, setFilter] = useState<Filter>('all');

  const withStatus = courses.map(course => ({
    course,
    status: getCourseProgress(course.completedLessons, course.totalLessons).status,
  }));
  const count = (id: Filter) => id === 'all' ? withStatus.length : withStatus.filter(item => item.status === id).length;
  const visible = withStatus.filter(item => filter === 'all' || item.status === filter);
  // 강좌가 하나뿐이면 걸러 볼 것이 없으므로 필터를 숨긴다. 해당 강좌가 없는 상태 필터도 숨긴다.
  const filters = courses.length > 1 ? FILTERS.filter(item => item.id === 'all' || count(item.id) > 0) : [];

  return (
    <section className={styles.coursesSection} aria-labelledby="my-courses-title">
      <div className={styles.sectionHeader}>
        <h2 id="my-courses-title" className={styles.sectionTitle}>
          내 강좌 <span className={styles.sectionCount}>{courses.length}</span>
        </h2>
        {filters.length > 1 && (
          <div className={styles.filters} role="group" aria-label="강좌 상태로 걸러 보기">
            {filters.map(item => (
              <button
                key={item.id}
                type="button"
                className={styles.filterButton}
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
                <span className={styles.filterCount}>{count(item.id)}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <ul className={styles.coursesGrid}>
        {visible.map(({ course }) => (
          <li key={course.enrollmentId} className={styles.coursesItem}>
            <CourseCard
              courseId={course.courseId}
              cohortId={course.cohortId}
              courseTitle={course.courseTitle}
              cohortTitle={course.cohortTitle}
              description={course.description}
              thumbnailUrl={course.thumbnailUrl}
              totalLessons={course.totalLessons}
              completedLessons={course.completedLessons}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
