/**
 * 저장소에 들어 있는 교수 소리 자산(public/learn/professors/<id>/). 지금은 어드민 교수진 화면에서만 들어 본다.
 * - 강의 소개 음성: 교수가 자기 과목을 소개하는 음성(ElevenLabs에서 만든 MP3, 꼬리표 제거). intro-voice-v1.mp3
 * 학습자 화면(강의 커버 등)에서 쓰게 되면 등록부 열로 옮길지 먼저 정한다. 파일이 실제로 있는지는 audio-assets.test.ts가 검사한다.
 */
const INTRO_VOICE:Record<string,{src:string;seconds:number}>={
 maren:{src:'/learn/professors/maren/intro-voice-v1.mp3',seconds:35},
};
export const professorIntroVoice=(id:string)=>INTRO_VOICE[id];
export const INTRO_VOICE_IDS=Object.keys(INTRO_VOICE);
