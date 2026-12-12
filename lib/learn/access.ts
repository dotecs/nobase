import { createServerSupabaseClient } from '@/lib/supabase-server';
import { createAdminSupabaseClient } from '@/lib/supabase-admin';
import { decideEnrollmentAccess, type EnrollmentAccessRow } from '@/lib/cohort-closure';

export type LearnAccess = { granted: boolean; reason: 'admin' | 'enrolled' | 'cohort_closed' | 'not_enrolled' | 'anonymous' };

export async function hasLearnAccess(userId: string | null | undefined, options: { requireEnrollment?: boolean } = {}): Promise<LearnAccess> {
  if (!userId) return { granted: false, reason: 'anonymous' };
  const client = await createServerSupabaseClient();
  const profile = await client.from('profiles').select('role').eq('user_id', userId).single();
  if (!options.requireEnrollment && (profile.data as { role: string } | null)?.role === 'admin') return { granted: true, reason: 'admin' };
  const result = await createAdminSupabaseClient().from('enrollments')
    .select('id, status, cohort:cohorts!inner(closed_at, course:courses!inner(slug))')
    .eq('user_id', userId).eq('status', 'active').eq('cohort.course.slug', 'root-math');
  if (result.error) return { granted: false, reason: 'not_enrolled' };
  const rows = ((result.data ?? []) as unknown as (EnrollmentAccessRow & { cohort: { course: { slug: string } | null } | null })[])
    .filter(row => row.cohort?.course?.slug === 'root-math');
  // 종료된 기수의 등록은 근거가 되지 않는다. 열린 기수 등록이 하나라도 있으면 유지한다.
  const decision = decideEnrollmentAccess(rows);
  return { granted: decision.granted, reason: decision.reason };
}
