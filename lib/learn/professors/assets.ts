import type {ProfessorBackground} from './schema';

/**
 * 저장소에 들어 있는 교수 정적 자산(public/learn/professors/<id>/). 파일 이름 규칙은 여기 한 곳에만 둔다.
 * - 강의 커버: scripts/convert-professor-covers.mjs → cover-v1.webp (테오: cover-v2.webp, 1664×936). 전체 과목(/subjects)과 어드민 교수진 화면에서 쓴다.
 *   과목 화면은 채택된 정적 커버만 사용한다. 강의 배경 및 등록부 값과는 별개다.
 * - 강의 배경: scripts/convert-professor-backgrounds.mjs → bg-*-v1.webp. 학습자 스튜디오는 등록부(learn_professors.background)만 읽는다.
 *   여기 값은 등록부에 아직 넣지 않은 교수를 어드민 강의실 미리보기로 보여 줄 때만 쓴다.
 * 파일이 실제로 있는지는 professors/assets.test.ts가 검사한다.
 */
export const SHIPPED_PROFESSOR_IDS=['maren','rio','ordin','serin','isol','teo','nadia','kael'] as const;
const shipped=(id:string)=>(SHIPPED_PROFESSOR_IDS as readonly string[]).includes(id);

export interface ProfessorCover{src:string;width:number;height:number}
export const professorCover=(id:string):ProfessorCover|undefined=>shipped(id)?{src:`/learn/professors/${id}/cover-v${id==='teo'?2:1}.webp`,width:1664,height:936}:undefined;

export const shippedBackground=(id:string):ProfessorBackground|undefined=>shipped(id)?{
 light:`/learn/professors/${id}/bg-landscape-light-v1.webp`,dark:`/learn/professors/${id}/bg-landscape-dark-v1.webp`,
 portrait_light:`/learn/professors/${id}/bg-portrait-light-v1.webp`,portrait_dark:`/learn/professors/${id}/bg-portrait-dark-v1.webp`,
}:undefined;

/**
 * 자막 유리에 입히는 색조("색상각 채도"). 교수의 강의 배경(bg-landscape-light/dark)에서 가장 많이 나오는 색조를 뽑고 화면에서 다듬은 값이다.
 * 밝기와 투명도는 styles/globals.css의 --studio-caption이 테마별로 정한다. 배경 그림을 바꾸면 이 값도 다시 뽑는다.
 */
export interface CaptionTint{light:string;dark:string}
const CAPTION_TINTS:Record<(typeof SHIPPED_PROFESSOR_IDS)[number],CaptionTint>={
 maren:{light:'28 45%',dark:'28 40%'},rio:{light:'262 28%',dark:'238 30%'},ordin:{light:'23 32%',dark:'353 8%'},serin:{light:'318 26%',dark:'268 28%'},
 isol:{light:'33 28%',dark:'163 28%'},teo:{light:'280 20%',dark:'232 36%'},nadia:{light:'43 32%',dark:'130 24%'},kael:{light:'26 40%',dark:'24 30%'},
};
export const professorCaptionTint=(id:string):CaptionTint|undefined=>(CAPTION_TINTS as Record<string,CaptionTint|undefined>)[id];

/**
 * 대단원 그림(960×540, 왼쪽 40%는 글자 자리로 비어 있다): scripts/convert-unit-thumbnails.mjs → public/learn/units/<대단원 id>-v1.webp.
 * 확률과 통계는 그림을 만들지 않았다. 파일이 실제로 있는지는 professors/unit-covers.test.ts가 검사한다.
 */
const UNIT_COVER_SUBJECTS=['basic','func','alggeo','diff','integ','linalg','multi','engmath'];
export const unitCover=(unitId:string):string|undefined=>UNIT_COVER_SUBJECTS.includes(unitId.replace(/-\d+$/,''))?`/learn/units/${unitId}-v1.webp`:undefined;

/** 강의 썸네일에 쓰는 교수 자료(강의 목록). 썸네일 포맷은 components/learn/lesson/LessonThumbnail.tsx. */
export interface LessonThumb{/** 강의가 든 대단원의 그림. 있으면 커버보다 먼저 쓴다 */unit?:string;/** 교수의 강의 커버 */cover?:string;/** 교수 이름 */professor?:string;/** 과목 이름(썸네일 왼쪽 위 시리즈 표시) */subject?:string}
