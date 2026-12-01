import ErrorPage from '@/components/ErrorPage/ErrorPage';
import { COHORT_CLOSED_TITLE, COHORT_CLOSED_DESCRIPTION } from '@/lib/cohort-closure';

/** 종료된 기수의 학생이 강의 자료·공지에 들어왔을 때 보는 안내 화면 */
export default function CohortClosedNotice() {
  return (
    <ErrorPage
      icon="lock"
      title={COHORT_CLOSED_TITLE}
      description={COHORT_CLOSED_DESCRIPTION}
      primaryAction={{ label: '대시보드로 이동', href: '/dashboard' }}
      secondaryAction={{ label: '다른 강좌 보기', href: '/courses' }}
    />
  );
}
