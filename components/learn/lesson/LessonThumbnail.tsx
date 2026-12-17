import Image from 'next/image';
import type {LessonThumb} from '@/lib/learn/professors/assets';
import styles from './thumbnail.module.css';

/**
 * 강의 썸네일 포맷(16:9). 강의 목록의 모든 항목이 이 한 가지 모양을 쓴다.
 *   - 바탕: 강의가 든 대단원의 그림. 왼쪽이 비어 있게 그린 그림이라 자르지 않고, 제목을 왼쪽에 둔다.
 *     대단원 그림이 없으면 교수의 강의 커버를 쓴다. 이때는 강의마다 잘라 내는 자리가 달라 서로 구분된다.
 *   - 왼쪽 위: 시리즈 표시(과목 이름 또는 "21강").
 *   - 아래: 굵은 제목 글자. 썸네일 크기에 맞춰 커지고 줄어든다.
 *   - 오른쪽 아래: 상태(완료, 준비 중) 또는 길이.
 * 그림 파일을 따로 만들지 않는다 — 제목이 바뀌면 썸네일도 따라 바뀐다. 둘 다 없으면 색 바탕에 같은 배치다.
 */
export type ThumbState='done'|'soon';
const hash=(text:string)=>{let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
/** 강의마다 커버에서 잘라 낼 자리(가로·세로 %, 확대). 같은 강의는 늘 같은 자리다. */
export function thumbCrop(lessonId:string){const h=hash(lessonId);return {x:h%101,y:15+(h>>>8)%71,zoom:1.3+((h>>>16)%6)/10};}
/** 제목 길이에 따른 글자 크기 단계. 짧을수록 크게. */
export function thumbTitleSize(title:string):'xl'|'lg'|'md'|'sm'{const length=[...title.replace(/\s/g,'')].length;return length<=4?'xl':length<=7?'lg':length<=12?'md':'sm';}

export function LessonThumbnail({lessonId,title,thumb,badge,state,meta,sizes='168px',priority=false,className}:{lessonId:string;title:string;thumb?:LessonThumb;/** 왼쪽 위 표시. 없으면 과목 이름 */badge?:string;state?:ThumbState;/** 오른쪽 아래 글자(길이 등). 상태가 있으면 상태가 먼저다 */meta?:string;sizes?:string;priority?:boolean;className?:string}){
 const crop=thumbCrop(lessonId),label=badge??thumb?.subject,corner=state==='done'?'완료':state==='soon'?'준비 중':meta;
 return <span className={className?`${styles.thumb} ${className}`:styles.thumb} data-lesson-thumb={lessonId} data-state={state} data-cover={!!(thumb?.unit||thumb?.cover)} data-art={thumb?.unit?'unit':undefined} aria-hidden="true">
  {thumb?.unit?<Image className={styles.image} src={thumb.unit} alt="" fill sizes={sizes} priority={priority}/>:thumb?.cover&&<Image className={styles.image} src={thumb.cover} alt="" fill sizes={sizes} priority={priority} style={{objectPosition:`${crop.x}% ${crop.y}%`,transformOrigin:`${crop.x}% ${crop.y}%`,transform:`scale(${crop.zoom})`}}/>}
  <span className={styles.scrim}/>
  {label&&<span className={styles.badge}>{label}</span>}
  <span className={styles.title} data-size={thumbTitleSize(title)}>{title}</span>
  {corner&&<span className={styles.corner}>{corner}</span>}
 </span>;
}
