import { notFound } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import CohortForm from '../CohortForm';
import EndCohortEnrollments from './EndCohortEnrollments';
import CohortClosure from './CohortClosure';
import { cohortEndFilter } from '@/lib/enrollment-status';

interface PageProps {
  params: Promise<{ cohortId: string }>;
}

export default async function EditCohortPage({ params }: PageProps) {
  const { cohortId } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: cohort, error } = await supabase
    .from('cohorts')
    .select('*')
    .eq('id', cohortId)
    .single();

  if (error || !cohort) {
    notFound();
  }

  const filter = cohortEndFilter(cohortId);
  const { count, error: countError } = await supabase.from('enrollments').select('id', { count: 'exact', head: true }).eq('cohort_id', filter.cohort_id).eq('status', filter.status);
  const closure = cohort as { title: string; closed_at: string | null; closed_by: string | null; closed_reason: string | null };
  let closedByName: string | null = null;
  if (closure.closed_by) {
    const { data: closer } = await supabase.from('profiles').select('name,email').eq('user_id', closure.closed_by).maybeSingle();
    const who = closer as { name: string | null; email: string | null } | null;
    closedByName = who?.name || who?.email || null;
  }
  return <><CohortForm initialData={cohort} /><CohortClosure cohortId={cohortId} title={closure.title} closedAt={closure.closed_at} closedByName={closedByName} closedReason={closure.closed_reason} activeCount={countError ? null : count} /><EndCohortEnrollments cohortId={cohortId} title={(cohort as { title: string }).title} activeCount={countError ? null : count} /></>;
}
