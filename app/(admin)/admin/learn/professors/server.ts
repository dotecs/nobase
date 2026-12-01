import {createAdminSupabaseClient} from '@/lib/supabase-admin';
import type {ProfessorsClient} from '@/lib/learn/professors/personas';

/** learn_professors는 RLS로 막혀 있다. requireCoach()를 거친 뒤 서비스 키로만 읽고 쓴다. */
export const professorsDb=()=>createAdminSupabaseClient() as unknown as ProfessorsClient;
export function missingTable(error:unknown){
 const code=(error as {code?:string})?.code;
 return code==='42P01'||code==='PGRST205';
}
