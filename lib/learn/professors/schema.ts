import {z} from 'zod';
export const professorVoiceSchema=z.object({id:z.string().min(1),stability:z.number(),similarity_boost:z.number(),style:z.number(),speed:z.number()});
export type ProfessorVoice=z.infer<typeof professorVoiceSchema>;
const asset=z.string().startsWith('/learn/professors/');
export const professorBackgroundSchema=z.object({light:asset,dark:asset,portrait_light:asset,portrait_dark:asset});
export type ProfessorBackground=z.infer<typeof professorBackgroundSchema>;
export const professorMusicSchema=z.object({main:asset});
/** 교수 초상화(어드민 교수진 화면). 069 마이그레이션의 learn_professors.portrait. */
export const professorPortraitSchema=z.object({src:asset,width:z.number().int().positive(),height:z.number().int().positive()});
export type ProfessorPortrait=z.infer<typeof professorPortraitSchema>;
/** 강의가 쓰는 교수 정보(등록부). learn_professors 표에서 registered=true인 행을 이 모양으로 바꿔 쓴다. */
export const professorSchema=z.object({id:z.string().min(1),name:z.string().min(1),subject_ids:z.array(z.string().min(1)),intro:z.string(),voice:professorVoiceSchema.optional(),background:professorBackgroundSchema.optional(),music:professorMusicSchema.optional()});
export type Professor=z.infer<typeof professorSchema>;
export const registrySchema=z.array(professorSchema).superRefine((professors,ctx)=>{
 const subjects=new Set<string>(),ids=new Set<string>();
 for(const professor of professors){
  if(ids.has(professor.id))ctx.addIssue({code:'custom',message:'교수 ID 중복'});ids.add(professor.id);
  for(const subject of professor.subject_ids){if(subjects.has(subject))ctx.addIssue({code:'custom',message:'과목의 교수 중복: '+subject});subjects.add(subject);}
 }
});
