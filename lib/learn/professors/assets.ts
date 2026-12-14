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

/** 강의 썸네일에 쓰는 교수 자료(강의 목록). 썸네일 포맷은 components/learn/lesson/LessonThumbnail.tsx. */
export interface LessonThumb{/** 교수의 강의 커버 */cover?:string;/** 교수 이름 */professor?:string;/** 과목 이름(썸네일 왼쪽 위 시리즈 표시) */subject?:string}

/**
 * 강의 중 배경음악(잔잔한 곡). 도입 화면의 곡(intro-v1.mp3)과 다른 파일이다.
 * 곡 파일을 public/learn/professors/<id>/bgm-v1.mp3 로 넣고 여기에 교수 id를 적으면 그 교수의 강의에서 쓰인다.
 * 아직 없는 교수의 강의에서는 도입 곡을 대신 낮게 튼다.
 */
export const LESSON_BGM_IDS:readonly string[]=[];
export const professorLessonMusic=(id:string):string|undefined=>LESSON_BGM_IDS.includes(id)?`/learn/professors/${id}/bgm-v1.mp3`:undefined;
