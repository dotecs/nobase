'use client';
import {useEffect,useRef,useState} from 'react';
import {FaChevronLeft,FaChevronRight,FaTimes,FaCopy,FaExternalLinkAlt} from 'react-icons/fa';
import {LessonText} from '@/components/learn/lesson/LessonText';
import type {AtlasHit} from '@/lib/learn/lessons/ability-atlas-view';
import {AbilityIcon,subjectStyle} from './AbilityTile';
import styles from './abilities.module.css';
function CopyButton({value,label}:{value:string;label:string}){
 const [copied,setCopied]=useState(false),[error,setError]=useState(''),timer=useRef<ReturnType<typeof setTimeout>>();
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 return <><button type="button" className={styles.copy} aria-label={label} onClick={async()=>{try{await navigator.clipboard.writeText(value);setError('');setCopied(true);clearTimeout(timer.current);timer.current=setTimeout(()=>setCopied(false),2000);}catch{setError('복사하지 못했습니다. 내용을 직접 선택해 주세요.');}}}><FaCopy aria-hidden/>{copied?'복사됨':'복사'}</button>{error&&<span role="alert">{error}</span>}</>;
}
export function AbilityDetail({hit,previous,next,onMove,onClose}:{hit:AtlasHit;previous:string|null;next:string|null;onMove:(id:string)=>void;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),heading=useRef<HTMLHeadingElement>(null),{ability}=hit;
 useEffect(()=>{
  const element=dialog.current;if(!element)return;
  const media=window.matchMedia('(max-width: 959px)');
  const sync=()=>{element.close();if(media.matches)element.showModal();else element.show();heading.current?.focus({preventScroll:true});};
  sync();media.addEventListener('change',sync);return()=>{media.removeEventListener('change',sync);element.close();};
 },[]);
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[ability.id]);
 useEffect(()=>{const key=(event:KeyboardEvent)=>{const target=event.target;if(target instanceof Element&&target.closest('input,textarea,select,[contenteditable="true"]'))return;if(event.key==='Escape'){event.preventDefault();onClose();}else if(event.key==='ArrowLeft'&&previous){event.preventDefault();onMove(previous);}else if(event.key==='ArrowRight'&&next){event.preventDefault();onMove(next);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[previous,next,onMove,onClose]);
 return <dialog open ref={dialog} className={styles.detail} style={subjectStyle(hit.subject.id)} aria-labelledby="atlas-detail-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={event=>{if(event.target!==event.currentTarget)return;const box=event.currentTarget.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)onClose();}}>
  <div className={styles.detailTools}><button type="button" aria-label="이전 능력" disabled={!previous} onClick={()=>previous&&onMove(previous)}><FaChevronLeft aria-hidden/>이전</button><button type="button" aria-label="다음 능력" disabled={!next} onClick={()=>next&&onMove(next)}>다음<FaChevronRight aria-hidden/></button><button type="button" className={styles.close} aria-label="상세 닫기" onClick={onClose}><FaTimes aria-hidden/></button></div>
  <div className={styles.detailIcon}><AbilityIcon key={ability.id} ability={ability}/></div>
  <h2 id="atlas-detail-title" ref={heading} tabIndex={-1}>{ability.label??'성취 능력'}</h2>
  <div className={styles.fullText}><LessonText authored text={ability.text}/></div>
  <p className={styles.path}>{hit.subject.title} › {hit.unit.title} › {hit.topic.title}</p>
  <div className={styles.copyRow}><code>{ability.id}</code><CopyButton key={ability.id} value={ability.id} label="능력 ID 복사"/></div>
  <section><h3>강의</h3>{ability.lessons.length?<ul className={styles.lessonList}>{ability.lessons.map(lesson=><li key={lesson.id}><a href={'/learn/lesson/'+encodeURIComponent(lesson.id)+'?draft=1'} target="_blank" rel="noopener noreferrer"><span><strong>{lesson.title}</strong><small>{lesson.kind==='worked'?'문제풀이':lesson.kind==='concept'?'개념':'종류 미확인'}</small></span><span className={styles.badge}>{lesson.published?'공개':lesson.status==='missing'?'없음':'초안'}</span><FaExternalLinkAlt aria-label="새 탭"/></a></li>)}</ul>:<p className={styles.muted}>이 능력을 다루는 강의가 아직 없습니다.</p>}</section>
  {ability.concepts.length>0&&<section><h3>개념</h3><ul className={styles.ids}>{ability.concepts.map(id=><li key={id}><code>{id}</code></li>)}</ul></section>}
  {ability.legacy.length>0&&<section><h3>옛 번호</h3><ul className={styles.ids}>{ability.legacy.map(id=><li key={id}>{id}</li>)}</ul></section>}
  <section><h3>아이콘 파일 이름</h3><div className={styles.copyRow}><code>{ability.id}.webp</code><CopyButton key={ability.id+'.webp'} value={ability.id+'.webp'} label="아이콘 파일 이름 복사"/></div></section>
 </dialog>;
}
