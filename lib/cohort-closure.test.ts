import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  buildClosureEvent, closeConfirmationValid, cohortEnrollmentAccess, courseEnrollmentAccess,
  decideEnrollmentAccess, isCohortClosed, type EnrollmentAccessRow,
} from './cohort-closure';

const open = (id = 'open'): EnrollmentAccessRow => ({ status: 'active', cohort: { id, closed_at: null } });
const closed = (id = 'closed'): EnrollmentAccessRow => ({ status: 'active', cohort: { id, closed_at: '2026-12-01T00:00:00Z' } });

describe('기수 종료 여부', () => {
  it('closed_at이 있으면 종료, 없으면 운영 중', () => {
    expect(isCohortClosed({ closed_at: '2026-12-01T00:00:00Z' })).toBe(true);
    expect(isCohortClosed({ closed_at: null })).toBe(false);
    expect(isCohortClosed({})).toBe(false);
    expect(isCohortClosed(null)).toBe(false);
  });
});

describe('수강 등록 접근 판정', () => {
  it('열린 기수에 수강 중이면 접근하고 그 기수를 돌려준다', () => {
    expect(decideEnrollmentAccess([open('c1')])).toEqual({ granted: true, reason: 'enrolled', cohortId: 'c1' });
  });
  it('종료된 기수의 수강생은 거부되고 이유는 cohort_closed', () => {
    expect(decideEnrollmentAccess([closed()])).toEqual({ granted: false, reason: 'cohort_closed', cohortId: null });
  });
  it('종료된 기수와 열린 기수에 함께 속하면 열린 기수로 접근을 유지한다', () => {
    expect(decideEnrollmentAccess([closed('old'), open('new')])).toEqual({ granted: true, reason: 'enrolled', cohortId: 'new' });
    expect(decideEnrollmentAccess([open('new'), closed('old')]).cohortId).toBe('new');
  });
  it('종료된 기수 여러 개에만 속하면 거부', () => {
    expect(decideEnrollmentAccess([closed('a'), closed('b')]).reason).toBe('cohort_closed');
  });
  it('등록이 없으면 not_enrolled', () => {
    expect(decideEnrollmentAccess([])).toEqual({ granted: false, reason: 'not_enrolled', cohortId: null });
    expect(decideEnrollmentAccess(null)).toEqual({ granted: false, reason: 'not_enrolled', cohortId: null });
  });
  it.each(['ended', 'on_hold', 'paused', 'pending'])('수강 중이 아닌 등록(%s)은 열린 기수여도 근거가 되지 않는다', status => {
    expect(decideEnrollmentAccess([{ status, cohort: { id: 'c', closed_at: null } }]).reason).toBe('not_enrolled');
  });
  it('수강 중이 아닌 종료 기수 등록은 cohort_closed 안내 대상이 아니다', () => {
    expect(decideEnrollmentAccess([{ status: 'ended', cohort: { id: 'c', closed_at: '2026-12-01T00:00:00Z' } }]).reason).toBe('not_enrolled');
  });
  it('기수 정보가 없는 등록은 근거가 되지 않는다', () => {
    expect(decideEnrollmentAccess([{ status: 'active', cohort: null }]).reason).toBe('not_enrolled');
  });
});

function fakeClient(response: { data: unknown; error: unknown }) {
  const calls = { table: '', select: '', filters: {} as Record<string, string> };
  const query = {
    select: (columns: string) => { calls.select = columns; return query; },
    eq: (key: string, value: string) => { calls.filters[key] = value; return query; },
    then: (resolve: (value: unknown) => unknown) => Promise.resolve(response).then(resolve),
  };
  return { calls, client: { from: (table: string) => { calls.table = table; return query; } } };
}

describe('강좌·기수 단위 조회', () => {
  it('강좌 판정은 수강 중 등록을 기수 종료 여부와 함께 읽는다', async () => {
    const { client, calls } = fakeClient({ data: [closed('old'), open('new')], error: null });
    expect(await courseEnrollmentAccess(client, 'user', 'course')).toEqual({ granted: true, reason: 'enrolled', cohortId: 'new' });
    expect(calls.table).toBe('enrollments');
    expect(calls.select).toContain('closed_at');
    expect(calls.filters).toEqual({ user_id: 'user', status: 'active', 'cohort.course_id': 'course' });
  });
  it('강좌의 유일한 기수가 종료됐으면 거부', async () => {
    const { client } = fakeClient({ data: [closed()], error: null });
    expect((await courseEnrollmentAccess(client, 'user', 'course')).reason).toBe('cohort_closed');
  });
  it('기수 판정은 그 기수의 등록만 본다', async () => {
    const { client, calls } = fakeClient({ data: [closed('c1')], error: null });
    expect(await cohortEnrollmentAccess(client, 'user', 'c1')).toEqual({ granted: false, reason: 'cohort_closed', cohortId: null });
    expect(calls.filters).toEqual({ user_id: 'user', status: 'active', cohort_id: 'c1' });
  });
  it('조회가 실패하면 접근을 주지 않는다', async () => {
    const { client } = fakeClient({ data: [open()], error: { message: 'boom' } });
    expect((await courseEnrollmentAccess(client, 'user', 'course')).granted).toBe(false);
    expect((await cohortEnrollmentAccess(client, 'user', 'c1')).granted).toBe(false);
  });
});

describe('어드민 종료 확인', () => {
  it('기수명을 그대로 입력하고 사유가 2~200자여야 한다', () => {
    expect(closeConfirmationValid('7기 BASIC', '7기 BASIC', '과정 종료')).toBe(true);
    expect(closeConfirmationValid('7기 BASIC', '7기 basic', '과정 종료')).toBe(false);
    expect(closeConfirmationValid('7기 BASIC', '7기 BASIC ', '과정 종료')).toBe(false);
    expect(closeConfirmationValid('7기 BASIC', '7기 BASIC', ' 끝 ')).toBe(false);
    expect(closeConfirmationValid('7기 BASIC', '7기 BASIC', 'x'.repeat(201))).toBe(false);
  });
  it('이력은 행위·사유·관리자를 남기고 빈 사유는 null', () => {
    expect(buildClosureEvent('c1', 'close', ' 과정 종료 ', 'admin')).toEqual({ cohort_id: 'c1', action: 'close', reason: '과정 종료', actor_id: 'admin' });
    expect(buildClosureEvent('c1', 'reopen', null, 'admin')).toEqual({ cohort_id: 'c1', action: 'reopen', reason: null, actor_id: 'admin' });
    expect(buildClosureEvent('c1', 'reopen', '  ', 'admin').reason).toBeNull();
  });
});

describe('마이그레이션 070 (RLS 쪽 차단)', () => {
  const sql = readFileSync(new URL('../supabase/migrations/070_cohort_closure.sql', import.meta.url), 'utf8');
  const body = sql.slice(0, sql.indexOf('-- ROLLBACK:'));
  it('머리말과 롤백 주석이 있다', () => {
    for (const label of ['-- 목적:', '-- 적용 여부:', '-- 적용일:', '-- 적용자:', '-- ROLLBACK:']) expect(sql).toContain(label);
  });
  it('종료 상태 열을 추가만 하고 기존 데이터를 바꾸지 않는다', () => {
    for (const column of ['closed_at timestamptz', 'closed_by uuid', 'closed_reason text']) expect(body).toContain('add column if not exists ' + column);
    expect(body).not.toMatch(/\b(drop\s+(table|column)|truncate|delete\s+from|update\s+public\.)/i);
  });
  it('수강 등록을 근거로 여는 함수와 정책이 모두 열린 기수만 인정한다', () => {
    for (const name of ['can_access_lesson', 'has_enrollment']) {
      const start = body.indexOf('function public.' + name), fn = body.slice(start, body.indexOf('$$;', start));
      expect(fn).toContain('c.closed_at is null');
    }
    for (const policy of ['announcements_select_enrolled', 'Users read own cohort subject_visibility_cohorts', 'Subjects visible per visibility rule', 'enrollments_insert_own']) {
      const start = body.indexOf(`alter policy "${policy}"`), statement = body.slice(start, body.indexOf(';', start));
      expect(start).toBeGreaterThan(-1);
      expect(statement).toContain('cohort_is_open');
    }
    const storage = body.slice(body.indexOf('alter policy "lesson_resources_select_enrolled"'));
    expect(storage.slice(0, storage.indexOf(';'))).toContain('c.closed_at is null');
  });
  it('강의·학습 테이블과 풀이 사진 버킷에 RESTRICTIVE 차단 정책을 건다', () => {
    for (const policy of ['lessons_cohort_closed_block', 'lesson_videos_cohort_closed_block', 'lesson_progress_cohort_closed_block', 'learn_evidence_cohort_closed_block']) {
      const start = body.indexOf(`create policy "${policy}"`);
      expect(start).toBeGreaterThan(-1);
      expect(body.slice(start, body.indexOf(';', start))).toContain('as restrictive');
    }
    expect(body).toMatch(/learn\\_%[\s\S]*as restrictive for all to authenticated using \(not public\.learn_closed_for_me\(\)\)/);
  });
  it('차단 판정은 관리자와 열린 기수 수강생을 빼고, 무료 레슨은 막지 않는다', () => {
    const start = body.indexOf('function public.course_closed_for_me'), fn = body.slice(start, body.indexOf('$$;', start));
    expect(fn).toContain('not public.is_admin()');
    expect(fn).toContain('c.closed_at is not null');
    expect(fn).toMatch(/and not exists[\s\S]*c\.closed_at is null/);
    expect(body).toContain('using (is_free or not public.course_closed_for_me(course_id))');
    expect(body).toContain('not l.is_free and public.course_closed_for_me(l.course_id)');
  });
  it('롤백이 추가한 정책·함수·열을 모두 되돌린다', () => {
    const rollback = sql.slice(sql.indexOf('-- ROLLBACK:'));
    for (const name of ['learn_evidence_cohort_closed_block', 'learn_cohort_closed_block', 'lessons_cohort_closed_block', 'lesson_videos_cohort_closed_block', 'lesson_progress_cohort_closed_block',
      'learn_closed_for_me', 'lesson_closed_for_me', 'course_closed_for_me', 'cohort_is_open', 'cohort_closure_events', 'drop column if exists closed_at']) expect(rollback).toContain(name);
  });
});
