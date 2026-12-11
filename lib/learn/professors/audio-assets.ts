/**
 * 저장소에 들어 있는 교수 소리 자산(public/learn/professors/<id>/). 어드민 교수진 화면과 과목 커버 페이지에서 사용한다.
 * - 강의 소개 음성: 교수가 자기 과목을 소개하는 음성(ElevenLabs에서 만든 MP3, 꼬리표 제거). intro-voice-v1.mp3
 * 과목 커버는 이 정적 목록에서 제공하는 파일만 재생한다. 파일이 실제로 있는지는 audio-assets.test.ts가 검사한다.
 */
const INTRO_VOICE:Record<string,{src:string;seconds:number}>={
 maren:{src:'/learn/professors/maren/intro-voice-v1.mp3',seconds:35},
};
export const professorIntroVoice=(id:string)=>INTRO_VOICE[id];
export const INTRO_VOICE_IDS=Object.keys(INTRO_VOICE);
