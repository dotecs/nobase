/**
 * 기수 종료 판정 (마이그레이션 070_cohort_closure.sql과 같은 규칙)
 *
 * - 기수에 closed_at이 있으면 종료된 기수다. 그 기수의 수강 등록은 접근 근거가 되지 않는다.
 * - 수강 상태(enrollments.status)는 종료로 바뀌지 않는다. 재개하면 그대로 돌아온다.
 * - 같은 범위(강좌 또는 기수)에서 열린 기수에 수강 중인 등록이 하나라도 있으면 접근을 유지한다.
 * - 관리자 예외는 호출하는 쪽에서 먼저 처리한다. 여기는 수강 등록만 본다.
 */

export type CohortClosureFields = { closed_at: string | null };

/** 수강 등록 한 건과 그 기수의 종료 여부 */
export type EnrollmentAccessRow = { status: string; cohort: (CohortClosureFields & { id?: string }) | null };

export type EnrollmentAccess =
  | { granted: true; reason: 'enrolled'; cohortId: string | null }
  | { granted: false; reason: 'cohort_closed' | 'not_enrolled'; cohortId: null };

export const COHORT_CLOSED_TITLE = '수강 기수가 종료되었습니다';
export const COHORT_CLOSED_DESCRIPTION = '이 기수의 수강 기간이 끝나 강의 자료와 학습 서비스를 더 이용할 수 없습니다. 궁금한 점은 운영진에게 문의해 주세요.';
export const COHORT_CLOSED_API_ERROR = '수강 기수가 종료되어 이용할 수 없습니다.';

export function isCohortClosed(cohort: Partial<CohortClosureFields> | null | undefined): boolean {
  return Boolean(cohort?.closed_at);
}

/**
 * 같은 범위의 수강 등록들로 접근을 판정한다.
 * 수강 중(active)이 아닌 등록과 기수 정보가 없는 등록은 근거가 되지 않는다.
 */
export function decideEnrollmentAccess(rows: readonly EnrollmentAccessRow[] | null | undefined): EnrollmentAccess {
  const active = (rows ?? []).filter(row => row.status === 'active' && row.cohort);
  const open = active.find(row => !isCohortClosed(row.cohort));
  if (open) return { granted: true, reason: 'enrolled', cohortId: open.cohort?.id ?? null };
  if (active.length) return { granted: false, reason: 'cohort_closed', cohortId: null };
  return { granted: false, reason: 'not_enrolled', cohortId: null };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- 조인 필터(cohorts.course_id)는 생성된 타입에 없다
type Client = { from: (table: string) => any };

/** 이 사용자가 강좌에 열린 기수로 수강 중인지. 조회가 실패하면 접근을 주지 않는다. */
export async function courseEnrollmentAccess(client: Client, userId: string, courseId: string): Promise<EnrollmentAccess> {
  const result = await client.from('enrollments')
    .select('status, cohort:cohorts!inner(id, course_id, closed_at)')
    .eq('user_id', userId).eq('status', 'active').eq('cohort.course_id', courseId);
  if (result.error) return { granted: false, reason: 'not_enrolled', cohortId: null };
  return decideEnrollmentAccess(result.data as EnrollmentAccessRow[]);
}

/** 이 사용자가 이 기수에 수강 중이고 기수가 열려 있는지 */
export async function cohortEnrollmentAccess(client: Client, userId: string, cohortId: string): Promise<EnrollmentAccess> {
  const result = await client.from('enrollments')
    .select('status, cohort:cohorts!inner(id, closed_at)')
    .eq('user_id', userId).eq('status', 'active').eq('cohort_id', cohortId);
  if (result.error) return { granted: false, reason: 'not_enrolled', cohortId: null };
  return decideEnrollmentAccess(result.data as EnrollmentAccessRow[]);
}

/** 어드민 종료 확인 입력 검증: 기수명을 그대로 입력하고 사유를 2~200자로 적어야 한다 */
export function closeConfirmationValid(title: string, confirmation: string, reason: string): boolean {
  const trimmed = reason.trim();
  return confirmation === title && trimmed.length >= 2 && trimmed.length <= 200;
}

export function buildClosureEvent(cohortId: string, action: 'close' | 'reopen', reason: string | null, actorId: string) {
  return { cohort_id: cohortId, action, reason: reason?.trim() || null, actor_id: actorId };
}
