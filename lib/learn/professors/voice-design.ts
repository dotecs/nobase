import type {Persona} from './personas';

/**
 * ElevenLabs 음성 디자인(Voice Design)에 붙여 넣을 글. 어드민 교수진 화면에서만 쓴다.
 * 성별·나이는 카드(persona)에서 읽고, 목소리 결은 카드의 '말투'를 영어로 옮겨 여기 적어 둔다.
 * 카드의 말투를 고치면 TIMBRE도 같이 고쳐야 한다. TIMBRE에 없는 교수는 카드의 한국어 말투를 그대로 붙인다.
 */
const TIMBRE:Record<string,string>={
 maren:'Generous, low, warm bass voice. Unhurried, even pace. Never sounds surprised or scolding when talking about a mistake; states a rule briefly and firmly.',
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
 maren:['[warmly, unhurried]','[chuckles softly]','[calm pause]'],
 rio:['[curious, bright]','[laughs lightly]','[excited breath]'],
 ordin:['[measured, firm]','[dry tone]','[clears throat]'],
 serin:['[crisp, clear]','[small laugh]','[short pause]'],
 isol:['[gently]','[soft chuckle]','[slow breath]'],
 teo:['[matter-of-fact]','[deadpan]','[short pause]'],
 nadia:['[confident, steady]','[light laugh]','[exhales]'],
 kael:['[relaxed, friendly]','[chuckles]','[thoughtful pause]'],
};
/**
 * 미리 듣기 글: 교수가 자기 과목을 소개하는 글. 카드의 공개 소개와 말투에 맞춰 썼고, 대괄호는 비언어 표시다.
 * 과목 이름이나 카드의 소개·말투를 고치면 여기도 같이 고친다. 여기 없는 교수는 카드의 대사에서 골라 만든다.
 */
const SUBJECT_INTRO:Record<string,string>={
 maren:'[warmly, unhurried] 안녕하세요, 여러분. 수학 기초를 맡은 마렌 토브입니다. 이 과목에서는 분수와 부호, 식의 계산처럼 자주 막히는 지점을 하나씩 짚어요. [calm pause] 규칙을 외우기 전에 작은 수로 두 계산을 끝까지 해보고, 무엇이 그대로 남는지 함께 확인합니다. [chuckles softly] 서두르지 않아도 돼요. 첫 줄부터 다시 시작하면 됩니다.',
 rio:'[curious, bright] 안녕하세요, 여러분! 기본 함수를 맡은 리오 벨렌이에요. 이 과목에서는 그래프를 그리기 전에 함수가 어떻게 움직일지 먼저 예상해 봐요. [excited breath] 예상이 맞으면 이유를 찾고, 빗나가면 어디서 달라졌는지 같이 살펴봅시다. [laughs lightly] 그래프가 화면 밖으로 달아나도 괜찮아요. 축을 늘리면 되니까요.',
 ordin:'[measured, firm] 안녕하십니까, 여러분. 대수와 기하를 맡은 오르딘 베크입니다. 이 과목에서는 식으로 계산하고, 그림으로 확인하며, 조건을 끝까지 점검합니다. [dry tone] 그림은 친절합니다. 다만 그림만 보고 정한 것은 아직 추정입니다. [short pause] 주어진 조건이 식의 어느 항에 들어가는지, 한 줄씩 근거를 적어 확인하겠습니다.',
 serin:'[crisp, clear] 안녕하세요, 여러분. 미분법을 맡은 세린 아르크예요. 이 과목에서는 변화의 순간을 정확히 읽고, 미분이 가능한 조건까지 확인해요. [short pause] 지금 묻는 것이 값인가요, 변하는 속도인가요? 이 질문 하나를 먼저 구별하면 계산이 훨씬 또렷해져요. [small laugh] 질문은 한 줄로, 답도 한 문장으로 정리해 볼게요.',
 isol:'[gently] 안녕하세요, 여러분. 적분법을 맡은 이솔 네브예요. 이 과목에서는 작은 조각마다 뜻을 붙이고, 그 조각을 모아 전체의 의미로 이어가요. [slow breath] 넓이든 쌓인 양이든, 무엇을 더하고 있는지 먼저 말로 정리한 다음 계산합니다. [soft chuckle] 조각이 많아 보여도 괜찮아요. 하나씩 더하면 됩니다.',
 teo:'[matter-of-fact] 안녕하세요, 여러분. 선형대수학을 맡은 테오 바스입니다. 이 과목에서는 좌표와 표현을 바꿔 가며 복잡한 계산 안의 구조를 찾습니다. [short pause] 같은 대상을 두 가지로 적어 나란히 놓고, 무엇이 그대로이고 무엇이 달라졌는지 비교하죠. [deadpan] 표기를 두 번 쓴다고 대상이 두 개가 되지는 않습니다. 책상 자리만 두 칸이지요.',
 nadia:'[confident, steady] 안녕하세요, 여러분. 다변수미적분을 맡은 나디아 로엔입니다. 이 과목에서는 무엇을 고정하고 어디로 움직일지 먼저 정합니다. 그러면 변수가 여러 개여도 차근차근 다룰 수 있습니다. [exhales] 한 번에 한 변수, 한 번에 한 단계씩 계산해 봅시다. [light laugh] 표시는 꼭 필요한 두 개만 남기겠습니다.',
 kael:'[relaxed, friendly] 안녕하세요, 여러분. 공학수학을 맡은 카엘 모로예요. 이 과목에서는 방정식을 풀고, 그 해가 실제로 어떤 움직임을 뜻하는지 확인합니다. [thoughtful pause] 답이 나오면 원래 식에 한번 넣어 볼 거예요. 값이 다르면 차이가 어디서 생겼는지 보면 됩니다. [chuckles] 펜은 검산까지 끝낸 다음에 내려놓기로 해요.',
};
const DEFAULT_TAGS=['[calmly]','[chuckles]','[short pause]'] as const;
/** 미리 듣기 글: 대표 대사 + 유머·관계 대사, 앞의 세 문장에는 비언어 표시를 붙인다. 100자가 안 되면 나머지 대사도 붙인다. */
export function voiceSample(p:Pick<Persona,'id'|'signature_line'|'self_correction'|'humor'|'relations'|'wrong_answers'>){
 if(SUBJECT_INTRO[p.id])return SUBJECT_INTRO[p.id];
 const tags=TAGS[p.id]??DEFAULT_TAGS;
 const pool=[p.signature_line,...p.humor,p.self_correction,...p.relations,...p.wrong_answers].map(bare).filter(Boolean);
 const picked=pool.filter(speakable);
 for(const line of pool){if(picked.join(' ').length>=VOICE_SAMPLE_MIN)break;if(!picked.includes(line))picked.push(line);}
 let text='';
 for(const [i,raw] of picked.entries()){const line=tags[i]?tags[i]+' '+raw:raw,next=text?text+' '+line:line;if(next.length>VOICE_SAMPLE_MAX)break;text=next;if(text.length>=260)break;}
 return text;
}
