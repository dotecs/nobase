import { professorIntroVoice } from './audio-assets';
/** Public names and introductions from the professor seed. No internal persona fields. */
const PROFILES:Record<string,{name:string;intro:string}>={
  "maren": {
    "name": "마렌 토브",
    "intro": "자주 막히는 지점을 하나씩 짚어, 첫 줄부터 다시 시작합니다."
  },
  "rio": {
    "name": "리오 벨렌",
    "intro": "그래프를 그리기 전에, 함수가 어떻게 움직일지 예상해봅니다."
  },
  "ordin": {
    "name": "오르딘 베크",
    "intro": "식으로 계산하고, 그림으로 확인하며 조건을 끝까지 점검합니다."
  },
  "serin": {
    "name": "세린 아르크",
    "intro": "변화의 순간을 정확히 읽고, 미분이 가능한 조건까지 확인합니다."
  },
  "isol": {
    "name": "이솔 네브",
    "intro": "작은 변화들을 모아, 전체가 어떻게 만들어지는지 설명합니다."
  },
  "teo": {
    "name": "테오 바스",
    "intro": "좌표와 표현을 바꾸며, 복잡한 계산 안의 구조를 찾습니다."
  },
  "nadia": {
    "name": "나디아 로엔",
    "intro": "무엇을 고정하고 어디로 움직일지 정하면, 여러 변수도 차근차근 다룰 수 있습니다."
  },
  "kael": {
    "name": "카엘 모로",
    "intro": "방정식을 풀고, 그 해가 실제로 어떤 움직임을 뜻하는지 확인합니다."
  }
};
/** Only shipped, selected media belongs here. Missing assets never produce a request. */
const INTRO_MUSIC:Record<string,string>={maren:'/learn/professors/maren/intro-v1.mp3'};
// Cover mix includes five seconds of silence before the greeting; the original voice stays unchanged.
const COVER_VOICE:Record<string,string>={maren:'/learn/professors/maren/intro-voice-cover-v2.mp3'};
export function professorSubjectIntro(id:string){
 const profile=PROFILES[id];
 if(!profile)return undefined;
 return {...profile,portrait:'/learn/professors/'+id+'/portrait-v1.webp',voice:COVER_VOICE[id]??professorIntroVoice(id)?.src,music:INTRO_MUSIC[id]};
}

/** 비로그인으로 여는 무료 강의(rm-01~05)에서 강의 중 되풀이하는 곡. 등록부 music.bgm과 같아야 한다. */
export const GUEST_LESSON_MUSIC=['/learn/professors/maren/bgm-v1.mp3'];
/** Exact shipped audio allowlist for unauthenticated subject introductions. */
export const PUBLIC_SUBJECT_INTRO_AUDIO=Object.keys(PROFILES).flatMap(id=>[professorIntroVoice(id)?.src,COVER_VOICE[id],INTRO_MUSIC[id]].filter((src):src is string=>!!src));

