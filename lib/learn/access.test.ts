import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hasLearnAccess } from './access';

const mock = vi.hoisted(() => ({ role: 'student', enrolled: true, rows: null as null | { status: string; cohort: { closed_at: string | null; course: { slug: string } } }[], failed: false, adminCreated: vi.fn(), filters: {} as Record<string, string>, select: vi.fn() }));
vi.mock('@/lib/supabase-server', () => ({ createServerSupabaseClient: async () => ({
  from: (table: string) => {
    // A student session cannot read the unpublished course; never use it for this join.
    if (table !== 'profiles') throw new Error('Enrollment query used the student session');
    return { select: () => ({ eq: () => ({ single: async () => ({ data: { role: mock.role }, error: null }) }) }) };
  },
}) }));
vi.mock('@/lib/supabase-admin', () => ({ createAdminSupabaseClient: () => {
  mock.adminCreated();
  return { from: (table: string) => {
    expect(table).toBe('enrollments');
    const query = {
      select: (columns: string) => { mock.select(columns); return query; },
      eq: (key: string, value: string) => { mock.filters[key] = value; return query; },
      then: (resolve: (value: unknown) => unknown) => Promise.resolve(mock.failed ? { data: null, error: { message: 'column cohorts.closed_at does not exist' } } : { data: mock.rows ?? (mock.enrolled ? [{ status: 'active', cohort: { closed_at: null, course: { slug: 'root-math' } } }] : []), error: null }).then(resolve),
    };
    return query;
  } };
} }));

describe('learn access to an unpublished course', () => {
  beforeEach(() => { mock.role = 'student'; mock.enrolled = true; mock.rows = null; mock.failed = false; mock.filters = {}; vi.clearAllMocks(); });
  it('비공개 과정 등록자는 service role 조회로 enrolled', async () => {
    expect(await hasLearnAccess('authenticated-student')).toEqual({ granted: true, reason: 'enrolled' });
    expect(mock.adminCreated).toHaveBeenCalledOnce();
    expect(mock.select).toHaveBeenCalledWith('id, status, cohort:cohorts!inner(closed_at, course:courses!inner(slug))');
    expect(mock.filters).toEqual({ user_id: 'authenticated-student', status: 'active', 'cohort.course.slug': 'root-math' });
  });
  it('미등록 학생은 not_enrolled', async () => {
    mock.enrolled = false;
    expect(await hasLearnAccess('authenticated-student')).toEqual({ granted: false, reason: 'not_enrolled' });
  });
  it('관리자는 기존 세션 판정으로 admin, 등록 조회 생략', async () => {
    mock.role = 'admin';
    expect(await hasLearnAccess('authenticated-admin')).toEqual({ granted: true, reason: 'admin' });
    expect(mock.adminCreated).not.toHaveBeenCalled();
  });
});

describe('기수 종료와 학습 서비스 접근', () => {
  const row = (closed_at: string | null) => ({ status: 'active', cohort: { closed_at, course: { slug: 'root-math' } } });
  beforeEach(() => { mock.role = 'student'; mock.enrolled = true; mock.rows = null; mock.failed = false; mock.filters = {}; vi.clearAllMocks(); });
  it('종료된 기수의 학생은 cohort_closed로 거부', async () => {
    mock.rows = [row('2026-12-01T00:00:00Z')];
    expect(await hasLearnAccess('closed-student')).toEqual({ granted: false, reason: 'cohort_closed' });
  });
  it('종료된 기수와 열린 기수에 함께 속하면 enrolled 유지', async () => {
    mock.rows = [row('2026-12-01T00:00:00Z'), row(null)];
    expect(await hasLearnAccess('both-student')).toEqual({ granted: true, reason: 'enrolled' });
  });
  it('관리자는 기수 종료와 무관하게 admin, 단 requireEnrollment면 수강 판정을 따른다', async () => {
    mock.role = 'admin'; mock.rows = [row('2026-12-01T00:00:00Z')];
    expect(await hasLearnAccess('admin')).toEqual({ granted: true, reason: 'admin' });
    expect(await hasLearnAccess('admin', { requireEnrollment: true })).toEqual({ granted: false, reason: 'cohort_closed' });
  });
  it('조회가 실패하면 접근을 주지 않는다', async () => {
    mock.failed = true;
    expect(await hasLearnAccess('student')).toEqual({ granted: false, reason: 'not_enrolled' });
  });
});
