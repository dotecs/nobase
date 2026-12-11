import { redirect } from 'next/navigation';
import { createServerSupabaseClient, getUser, getProfile } from '@/lib/supabase-server';
import { Header } from '@/components';
import { getCourseProgress } from '@/components/CourseCard/CourseCard';
import { Profile } from '@/lib/database.types';
import { isBookingEligible } from '@/lib/pricing';
import { type DashboardCourse } from './DashboardCourses';
import DashboardView from './DashboardView';
import styles from './dashboard.module.css';

export default async function DashboardPage() {
  const user = await getUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = await createServerSupabaseClient();

  // 내 수강 목록 조회
  const [{ data: enrollmentsData }, profileData] = await Promise.all([
    supabase
      .from('enrollments')
      .select(`
        *,
        cohorts (
          *,
          courses (*)
        )
      `)
      .eq('user_id', user.id)
      .eq('status', 'active')
      .order('created_at', { ascending: false }),
    getProfile(),
  ]);

  const profile = profileData as Profile | null;
  const enrollments = (enrollmentsData || []) as any[];
  const canBook = isBookingEligible(enrollments.flatMap(item => item.cohorts ? [item.cohorts] : []));

  // 수강 강좌들을 묶어서 조회하되, 응답 행 수 제한으로 레슨이 누락되지 않게 페이지 처리.
  const courseIds = [...new Set<string>(enrollments.map(e => e.cohorts?.courses?.id).filter(Boolean))];
  const lessons: { id: string; course_id: string; is_published: boolean }[] = [];
  const pageSize = 500;
  if (courseIds.length > 0) {
    for (let offset = 0; ; offset += pageSize) {
      const { data } = await supabase.from('lessons')
        .select('id, course_id, is_published').in('course_id', courseIds)
        .order('id').range(offset, offset + pageSize - 1);
      const page = data || [];
      lessons.push(...page);
      if (page.length < pageSize) break;
    }
  }
  const publishedLessonIds = lessons.filter(l => l.is_published).map(l => l.id);
  // 긴 URL과 응답 제한을 피하도록 진도 조회의 ID 목록도 나눔.
  const progressQueries: PromiseLike<{ data: { lesson_id: string }[] | null }>[] = [];
  for (let offset = 0; offset < publishedLessonIds.length; offset += 200) {
    progressQueries.push(supabase.from('lesson_progress').select('lesson_id')
      .eq('user_id', user.id).eq('completed', true)
      .in('lesson_id', publishedLessonIds.slice(offset, offset + 200)));
  }
  const progressResults = await Promise.all(progressQueries);
  const completedIds = new Set(progressResults.flatMap(({ data }) =>
    ((data || []) as { lesson_id: string }[]).map(p => p.lesson_id)
  ));
  const enrollmentsWithProgress = enrollments.filter(e => e.cohorts?.courses).map(enrollment => {
    const cohort = enrollment.cohorts;
    const course = cohort.courses;
    const courseLessons = lessons.filter(l => l.course_id === course.id);
    return {
      ...enrollment,
      course,
      cohort,
      totalLessons: courseLessons.length,
      completedLessons: courseLessons.filter(l => l.is_published && completedIds.has(l.id)).length,
    };
  });

  const courses: DashboardCourse[] = enrollmentsWithProgress.map(item => ({
    enrollmentId: item.id,
    courseId: item.course.id,
    cohortId: item.cohort.id,
    courseTitle: item.course.title,
    cohortTitle: item.cohort.title ?? null,
    description: item.course.description ?? null,
    thumbnailUrl: item.course.thumbnail_url ?? null,
    totalLessons: item.totalLessons,
    completedLessons: item.completedLessons,
  }));

  // 이어서 학습할 강좌: 가장 최근에 본 강의가 속한 강좌 → 학습 중 → 시작 전 순.
  let recentCourseId: string | null = null;
  let recentStudiedAt: string | null = null;
  if (courses.length > 0) {
    const { data: recentRows } = await supabase.from('lesson_progress')
      .select('lesson_id, updated_at').eq('user_id', user.id)
      .order('updated_at', { ascending: false }).limit(20);
    const courseByLesson = new Map(lessons.map(l => [l.id, l.course_id]));
    for (const row of (recentRows || []) as { lesson_id: string; updated_at: string }[]) {
      const courseId = courseByLesson.get(row.lesson_id);
      if (courseId) { recentCourseId = courseId; recentStudiedAt = row.updated_at; break; }
    }
  }
  const statusOf = (course: DashboardCourse) => getCourseProgress(course.completedLessons, course.totalLessons).status;
  const unfinished = courses.filter(course => statusOf(course) !== 'completed');
  const continueCourse = unfinished.find(course => course.courseId === recentCourseId)
    ?? unfinished.find(course => statusOf(course) === 'in_progress')
    ?? unfinished[0]
    ?? null;

  return (
    <div className={styles.page}>
      <Header
        userName={profile?.name || user.email}
        isLoggedIn={true}
        userRole={profile?.role}
      />

      <DashboardView
        displayName={profile?.name || '학습자'}
        canBook={canBook}
        courses={courses}
        continueCourse={continueCourse}
        lastStudiedAt={continueCourse && continueCourse.courseId === recentCourseId ? recentStudiedAt : null}
      />
    </div>
  );
}
