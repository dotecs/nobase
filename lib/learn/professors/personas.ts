import {z} from 'zod';
import type {SupabaseClient} from '@supabase/supabase-js';
import {professorBackgroundSchema,professorMusicSchema,professorPortraitSchema,professorVoiceSchema,type Professor} from './schema';

/** 교수 페르소나(내부 제작용). learn_professors.persona 열에 담긴다. 학습자 화면에는 name·intro만 쓴다. */
const text=z.string();
const lines=z.array(z.string());
export const personaBodySchema=z.object({
 gender:z.enum(['female','male']),
 apparent_age:text,
 look:z.object({body:text,face_hair:text,outfit:text,gesture:text}),
 voice_tone:text,
 endings:text,
 method:text,
 signature_line:text,
 limit:text,
 self_correction:text,
 never:text,
 emblem_spot:text.optional(),
 tastes:lines,
 wrong_answers:lines,
 humor:lines,
 relations:lines,
 props:z.array(z.object({name:z.string().min(1),does:text,not:text})),
 notes:z.array(z.object({title:text,text})).optional(),
});
export type PersonaBody=z.infer<typeof personaBodySchema>;
const id=z.string().regex(/^[a-z][a-z0-9-]*$/);
/** learn_professors 한 행 */
export const professorRowSchema=z.object({
 id,subject_id:z.string().min(1),sort:z.number().int(),name:z.string().min(1),intro:text,registered:z.boolean(),
 voice:professorVoiceSchema.nullable(),background:professorBackgroundSchema.nullable(),music:professorMusicSchema.nullable(),portrait:professorPortraitSchema.nullable().default(null),
 persona:personaBodySchema,card_version:z.string().nullable(),updated_at:z.string(),updated_by:z.string().nullable(),
});
export type ProfessorRow=z.infer<typeof professorRowSchema>;
/** 어드민 편집 단위: 이름·소개·등록 여부와 페르소나. id·과목·목소리·자산은 여기서 바꾸지 않는다. */
export const personaSchema=personaBodySchema.extend({id,name:z.string().min(1),subject_id:z.string().min(1),intro:text,registered:z.boolean()});
export type Persona=z.infer<typeof personaSchema>;
export const rowToPersona=(row:ProfessorRow):Persona=>({...row.persona,id:row.id,name:row.name,subject_id:row.subject_id,intro:row.intro,registered:row.registered});
export const personaToBody=(persona:Persona):PersonaBody=>personaBodySchema.parse(persona);
export const rowToProfessor=(row:ProfessorRow):Professor=>({id:row.id,name:row.name,subject_ids:[row.subject_id],intro:row.intro,
 ...(row.voice?{voice:row.voice}:{}),...(row.background?{background:row.background}:{}),...(row.music?{music:row.music}:{})});
export const GENDER_LABEL={female:'여성',male:'남성'} as const;

type Table<Row>={Row:Row;Insert:Partial<Row>;Update:Partial<Row>;Relationships:[]};
export type ProfessorsDatabase={public:{Tables:{learn_professors:Table<ProfessorRow>};Views:Record<never,never>;Functions:Record<never,never>;Enums:Record<never,never>;CompositeTypes:Record<never,never>}};
export type ProfessorsClient=SupabaseClient<ProfessorsDatabase>;
export async function professorRows(client:ProfessorsClient):Promise<ProfessorRow[]>{
 const result=await client.from('learn_professors').select('*').order('sort');
 if(result.error)throw result.error;
 return (result.data??[]).map(row=>professorRowSchema.parse(row));
}
