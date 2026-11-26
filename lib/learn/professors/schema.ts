import {z} from 'zod';
export const professorVoiceSchema=z.object({id:z.string().min(1),stability:z.number(),similarity_boost:z.number(),style:z.number(),speed:z.number()});
export type ProfessorVoice=z.infer<typeof professorVoiceSchema>;
const asset=z.string().startsWith('/learn/professors/');
export const professorSchema=z.object({id:z.string().min(1),name:z.string().min(1),subject_ids:z.array(z.string().min(1)),intro:z.string(),voice:professorVoiceSchema.optional(),background:z.object({light:asset,dark:asset,portrait_light:asset,portrait_dark:asset}).optional(),music:z.object({main:asset}).optional()});
export type Professor=z.infer<typeof professorSchema>;
export const professorsSchema=z.object({note:z.string(),card_version:z.string(),professors:z.array(professorSchema)}).superRefine((registry,ctx)=>{
 const subjects=new Set<string>(),ids=new Set<string>();
 for(const professor of registry.professors){
  if(ids.has(professor.id))ctx.addIssue({code:'custom',message:'교수 ID 중복'});ids.add(professor.id);
  for(const subject of professor.subject_ids){if(subjects.has(subject))ctx.addIssue({code:'custom',message:'과목의 교수 중복: '+subject});subjects.add(subject);}
 }
});
