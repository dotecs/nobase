import {expect,it} from 'vitest';
import {ageInEnglish,voicePrompt,voiceSample,VOICE_SAMPLE_MIN,VOICE_SAMPLE_MAX} from './voice-design';
import {professorVoiceInputSchema} from './schema';

it('reads the card age in English',()=>{
 expect(ageInEnglish('60대 후반')).toBe('late 60s');
 expect(ageInEnglish('20대 후반~30대 초반')).toBe('late 20s to early 30s');
 expect(ageInEnglish('40대')).toBe('40s');
 expect(ageInEnglish('나이 미상')).toBe('나이 미상');
});
it('builds the voice description from gender, age and timbre',()=>{
 const maren=voicePrompt({id:'maren',gender:'male',apparent_age:'60대 후반',voice_tone:'넉넉하고 낮은 저음.'});
 expect(maren).toContain('A native Korean man in his late 60s');
 expect(maren).toContain('low, warm bass');
 expect(maren.length).toBeGreaterThanOrEqual(20);expect(maren.length).toBeLessThanOrEqual(1000);
 const unknown=voicePrompt({id:'new-prof',gender:'female',apparent_age:'30대 중반',voice_tone:'또렷한 중고음.'});
 expect(unknown).toContain('woman in her mid 30s');expect(unknown).toContain('또렷한 중고음.');
});
it('picks a preview text without quote marks or formulas, within the length limits',()=>{
 const text=voiceSample({id:'teo',signature_line:'“두 표현을 나란히 놓겠습니다. 같은 대상을 어떻게 다르게 적었는지 보이나요?”',self_correction:'“제가 기준 이름까지 줄였군요. 왼쪽과 오른쪽에 이름을 붙이죠.”',
  humor:['“표기를 두 번 쓴다고 대상까지 두 개가 되지는 않습니다. 책상 자리만 두 칸이지요.”','“기호를 아끼다가 설명까지 절약했네요. 설명은 다시 돌려놓겠습니다.”'],relations:[],wrong_answers:['“diag(2,1)이 (1,1)을 (2,1)로 바꾼 일”']});
 expect(text).not.toMatch(/[“”]/);expect(text.startsWith('[matter-of-fact] 두 표현을')).toBe(true);expect(text).toContain('[deadpan] 표기를 두 번');expect(text).not.toContain('diag');
 expect(text.length).toBeGreaterThanOrEqual(VOICE_SAMPLE_MIN);expect(text.length).toBeLessThanOrEqual(VOICE_SAMPLE_MAX);
 const short=voiceSample({id:'someone-new',signature_line:'“대사”',self_correction:'',humor:[],relations:[],wrong_answers:['“1/2과 1/3”']});
 expect(short).toBe('[calmly] 대사 [chuckles] 1/2과 1/3');
});
it('checks the voice a coach types in',()=>{
 const ok={id:'apLXiNZEMBZ7cxxBoRlE',stability:.5,similarity_boost:.8,style:0,speed:1};
 expect(professorVoiceInputSchema.safeParse(ok).success).toBe(true);
 expect(professorVoiceInputSchema.safeParse({...ok,id:'bad id!'}).success).toBe(false);
 expect(professorVoiceInputSchema.safeParse({...ok,speed:2}).success).toBe(false);
 expect(professorVoiceInputSchema.safeParse({...ok,stability:Number.NaN}).success).toBe(false);
});
