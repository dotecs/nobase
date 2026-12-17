import {z} from 'zod';
export const professorVoiceSchema=z.object({id:z.string().min(1),stability:z.number(),similarity_boost:z.number(),style:z.number(),speed:z.number()});
export type ProfessorVoice=z.infer<typeof professorVoiceSchema>;
/** 어드민에서 목소리를 입력할 때의 검사. ElevenLabs voice id는 영문·숫자이고, 설정값은 ElevenLabs가 받는 범위다. */
export const professorVoiceInputSchema=z.object({id:z.string().regex(/^[A-Za-z0-9]{8,64}$/),stability:z.number().min(0).max(1),similarity_boost:z.number().min(0).max(1),style:z.number().min(0).max(1),speed:z.number().min(.7).max(1.2)});
/** 새로 입력할 때의 기본값. 등록부에 목소리가 없을 때 쓰는 기본 목소리의 설정과 같다. */
export const DEFAULT_VOICE_SETTINGS={stability:.5,similarity_boost:.8,style:0,speed:1} as const;
const asset=z.string().startsWith('/learn/professors/');
export const professorBackgroundSchema=z.object({light:asset,dark:asset,portrait_light:asset,portrait_dark:asset});
export type ProfessorBackground=z.infer<typeof professorBackgroundSchema>;
export const professorMusicSchema=z.object({main:asset,/** 강의 중 되풀이하는 배경음악. 없으면 main을 쓴다. */bgm:asset.optional()});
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
