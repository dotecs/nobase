import {introScript} from './intro-scripts';
import type {Persona} from './personas';

/**
 * ElevenLabs 음성 디자인(Voice Design)에 붙여 넣을 글. 어드민 교수진 화면에서만 쓴다.
 * 성별·나이는 카드(persona)에서 읽고, 목소리 결은 카드의 '말투'를 영어로 옮겨 여기 적어 둔다.
 * 카드의 말투를 고치면 TIMBRE도 같이 고쳐야 한다. TIMBRE에 없는 교수는 카드의 한국어 말투를 그대로 붙인다.
 */
const TIMBRE:Record<string,string>={
 maren:'Generous, low, warm bass voice of a big, jolly, courteous old professor. Breaks into hearty belly laughs, teases gently, and draws out a thoughtful hum before going on. Unhurried and playful when welcoming or reassuring, never scolding about a mistake; when stating a rule, drops the laughter and speaks briefly and firmly.',
 rio:'Bright mid-range voice. Curious and warm; gathers attention with a short question, then settles into long, flowing explanation. Lively through the warmth of sharing a discovery, not through loudness or speed.',
 ordin:'Firm, solid low voice. Short declarative sentences, measured and exact, dry and composed, like someone citing the source of each condition.',
 serin:'Clear, crisp mid-high voice. Precise and decisive; asks a pointed either-or question, then settles it in one sentence.',
 isol:'Soft mid-low voice. Smooth, connected phrasing that carries one idea into the next, with a distinct pause after each summary. Calm and gentle.',
 teo:'Plain, unadorned mid-range voice. Flat, even rhythm; dry and understated, and jokes are delivered in the same level tone. Neutral and matter-of-fact.',
 nadia:'Strong mid-range voice with firm projection. Steady, organized, step-by-step delivery at a moderate pace; confident but never rushed.',
 kael:'Slightly textured, grainy mid-low voice. Relaxed and conversational, like someone sitting beside you looking over the same calculation; calm, never dramatic.',
};
const PART={초반:'early',중반:'mid',후반:'late'} as const;
/** "60대 후반" → "late 60s", "20대 후반~30대 초반" → "late 20s to early 30s". 읽지 못하면 원문을 돌려준다. */
export function ageInEnglish(age:string){
 const parts=[...age.matchAll(/(\d0)대\s*(초반|중반|후반)?/g)].map(m=>`${m[2]?PART[m[2] as keyof typeof PART]+' ':''}${m[1]}s`);
 return parts.length?parts.join(' to '):age;
}
/** ElevenLabs가 받는 길이: 설명 20~1000자, 미리 듣기 글 100~1000자. */
export const VOICE_PROMPT_MAX=1000,VOICE_SAMPLE_MIN=100,VOICE_SAMPLE_MAX=1000;
const bare=(line:string)=>line.replace(/[“”"]/g,'').trim();
/** 수식 기호가 든 문장은 미리 듣기에서 어색하게 읽혀 뺀다. */
const speakable=(line:string)=>!/[\d=∫√^₀-₉⁰-⁹′″()/]/.test(line);
export function voicePrompt(p:Pick<Persona,'id'|'gender'|'apparent_age'|'voice_tone'>){
 const who=p.gender==='female'?['woman','her']:['man','his'];
 return `A native Korean ${who[0]} in ${who[1]} ${ageInEnglish(p.apparent_age)}, speaking standard Seoul Korean. ${TIMBRE[p.id]??p.voice_tone} A math professor narrating an online lesson: clear articulation, natural breathing, close studio microphone, no background noise, no music.`.slice(0,VOICE_PROMPT_MAX);
}
/**
 * 미리 듣기 글에 넣는 비언어 표시(ElevenLabs v3 이후 모델의 대괄호 오디오 태그). 순서대로 첫 문장 앞, 둘째 문장(유머) 앞, 셋째 문장 앞.
 * 교수 카드의 말투에 맞춰 골랐다. 여기 없는 교수는 DEFAULT_TAGS를 쓴다.
 */
const TAGS:Record<string,readonly [string,string,string]>={
 maren:['[kindly]','[laughing]','[thoughtful]'],
 rio:['[curious, bright]','[laughs lightly]','[excited breath]'],
 ordin:['[measured, firm]','[dry tone]','[clears throat]'],
 serin:['[crisp, clear]','[small laugh]','[short pause]'],
 isol:['[gently]','[soft chuckle]','[slow breath]'],
 teo:['[matter-of-fact]','[deadpan]','[short pause]'],
 nadia:['[confident, steady]','[light laugh]','[exhales]'],
 kael:['[relaxed, friendly]','[chuckles]','[thoughtful pause]'],
};
const DEFAULT_TAGS=['[calmly]','[chuckles]','[short pause]'] as const;
/** 미리 듣기 글: 대표 대사 + 유머·관계 대사, 앞의 세 문장에는 비언어 표시를 붙인다. 100자가 안 되면 나머지 대사도 붙인다. */
export function voiceSample(p:Pick<Persona,'id'|'signature_line'|'self_correction'|'humor'|'relations'|'wrong_answers'>){
 const script=introScript(p.id);
 if(script)return script; // 강의 소개 스크립트(intro-scripts.ts)가 있으면 그 글이 미리 듣기 글이다
 const tags=TAGS[p.id]??DEFAULT_TAGS;
 const pool=[p.signature_line,...p.humor,p.self_correction,...p.relations,...p.wrong_answers].map(bare).filter(Boolean);
 const picked=pool.filter(speakable);
 for(const line of pool){if(picked.join(' ').length>=VOICE_SAMPLE_MIN)break;if(!picked.includes(line))picked.push(line);}
 let text='';
 for(const [i,raw] of picked.entries()){const line=tags[i]?tags[i]+' '+raw:raw,next=text?text+' '+line:line;if(next.length>VOICE_SAMPLE_MAX)break;text=next;if(text.length>=260)break;}
 return text;
}
