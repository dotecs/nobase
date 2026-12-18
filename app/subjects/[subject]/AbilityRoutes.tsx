'use client';
import Image from 'next/image';
import Link from 'next/link';
import {useEffect,useId,useMemo,useRef,useState,type CSSProperties} from 'react';
import {FiArrowLeft,FiHexagon} from 'react-icons/fi';
import {LessonText} from '@/components/learn/lesson/LessonText';
import {ABILITY_RELATIONS,SUBJECT_GOALS,abilityCatalogById,planAbilityPath} from '@/lib/learn/ability-relations';
import styles from './subject.module.css';
type Ability={id:string;label:string;text:string;icon:string|null};
type Group={id:string;title:string;/** 대단원 그림 */cover:string|null;abilities:Ability[]};
export function AbilityRoutes({groups,subject}:{groups:Group[];subject:string}){
 const [inputMode,setInputMode]=useState<'pointer'|'keyboard'>('keyboard');
 const goals=SUBJECT_GOALS[subject]??[];
 const [goal,setGoal]=useState(goals[0]?.id??groups[0].abilities[0].id),[known,setKnown]=useState<Set<string>>(()=>new Set()),[revision,setRevision]=useState(0),[entered,setEntered]=useState(false);
 const [size,setSize]=useState({width:1000,height:500}),[opened,setOpened]=useState<number|null>(null),[focused,setFocused]=useState<Ability|null>(null),[showPlan,setShowPlan]=useState(false),[showConcepts,setShowConcepts]=useState(true);
 const map=useRef<HTMLDivElement>(null),back=useRef<HTMLButtonElement>(null),groupButtons=useRef<(HTMLButtonElement|null)[]>([]),planButton=useRef<HTMLButtonElement>(null);
 const unique=useId().replace(/:/g,''),glyph=unique+'-ability',arrow=unique+'-arrow';
 useEffect(()=>{const element=map.current;if(!element)return;const observer=new ResizeObserver(entries=>{const {width,height}=entries[0].contentRect;setSize({width,height});});observer.observe(element);const visible=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){setEntered(true);visible.disconnect();}},{threshold:.25});visible.observe(element);return()=>{observer.disconnect();visible.disconnect();};},[]);
 useEffect(()=>{if(opened!==null||showPlan)back.current?.focus({preventScroll:true});},[opened,showPlan]);
 const network=useMemo(()=>{
  const items=groups.flatMap((group,groupIndex)=>group.abilities.map(ability=>({ability,groupIndex})));
  const width=size.width,height=size.height;
  // Coordinates are presentation only; no relation is inferred from proximity or order.
  const positions=items.map((_,index)=>{const angle=index*2.399963229728653,r=Math.sqrt((index+.5)/items.length);return {x:width/2+Math.cos(angle)*r*width*.43,y:height/2+Math.sin(angle)*r*height*.41,angle:((angle%(Math.PI*2))+Math.PI*2)%(Math.PI*2)};}).sort((a,b)=>a.angle-b.angle);
  const radius=Math.min(14,Math.max(3.5,Math.sqrt(width*height/items.length)*.23));
  const points=items.map((item,index)=>({...item,...positions[index],r:radius})),indices=new Map(points.map((point,index)=>[point.ability.id,index]));
  const edges=ABILITY_RELATIONS.filter(edge=>indices.has(edge.from)&&indices.has(edge.to)).map(edge=>({...edge,source:indices.get(edge.from)!,target:indices.get(edge.to)!}));
  const labels=groups.map((group,index)=>{const members=points.filter(point=>point.groupIndex===index);const angle=members.reduce((sum,point)=>sum+point.angle,0)/members.length;const labelWidth=Math.min(width<700?108:164,width*.32);return {x:Math.max(labelWidth/2,Math.min(width-labelWidth/2,width/2+Math.cos(angle)*width*.44)),y:Math.max(22,Math.min(height-22,height/2+Math.sin(angle)*height*.46)),width:labelWidth};});
  for(let pass=0;pass<24;pass++)for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){const a=labels[i],b=labels[j];if(Math.abs(a.x-b.x)<(a.width+b.width)/2+4&&Math.abs(a.y-b.y)<40){const shift=(40-Math.abs(a.y-b.y))/2+1,direction=a.y<=b.y?1:-1;a.y=Math.max(22,Math.min(height-22,a.y-shift*direction));b.y=Math.max(22,Math.min(height-22,b.y+shift*direction));}}
  return {points,edges,labels,indices};
 },[groups,size]);
 const plan=useMemo(()=>planAbilityPath(goal,known),[goal,known]);
 const activeIds=new Map(plan.order.map((id,index)=>[id,index])),activeEdges=new Set(plan.edges.map(edge=>edge.id));
 const duration=2.6/Math.max(1,plan.order.length),external=plan.order.filter(id=>!network.indices.has(id));
 const selectedAbility=abilityCatalogById.get(goal)!,group=opened===null?null:groups[opened];
 const focusRelations=focused?ABILITY_RELATIONS.filter(edge=>edge.from===focused.id||edge.to===focused.id):[];
 const parents=focusRelations.filter(edge=>edge.kind==='prerequisite'&&edge.to===focused?.id),related=focusRelations.filter(edge=>edge.kind==='conceptual');
 const toggleKnown=(id:string)=>{setKnown(previous=>{const next=new Set(previous);if(next.has(id))next.delete(id);else next.add(id);return next;});setRevision(value=>value+1);};
 const close=()=>{const previous=opened,wasPlan=showPlan;setOpened(null);setFocused(null);setShowPlan(false);requestAnimationFrame(()=>{if(wasPlan)planButton.current?.focus({preventScroll:true});else if(previous!==null)groupButtons.current[previous]?.focus({preventScroll:true});});};
 const chooseGoal=(id:string)=>{setGoal(id);setRevision(value=>value+1);setOpened(null);setFocused(null);setShowPlan(false);};
 const pathFor=(source:number,target:number)=>{const a=network.points[source],b=network.points[target],length=Math.hypot(b.x-a.x,b.y-a.y)||1;return `M${a.x+(b.x-a.x)/length*(a.r+2)} ${a.y+(b.y-a.y)/length*(a.r+2)}L${b.x-(b.x-a.x)/length*(b.r+3)} ${b.y-(b.y-a.y)/length*(b.r+3)}`;};
 return <div className={styles.atlas} data-input={inputMode} onPointerDownCapture={()=>setInputMode('pointer')} onKeyDownCapture={event=>{if(['Tab','Enter',' ','Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))setInputMode('keyboard');}}>
  <div className={styles.atlasToolbar}><label className={styles.goalControl}>학습 목표<select aria-label="학습 목표" value={goal} onChange={event=>chooseGoal(event.target.value)}>{goals.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}{!goals.some(item=>item.id===goal)&&<option value={goal}>{selectedAbility.label}</option>}</select></label><div className={styles.graphControls}><button type="button" onClick={()=>{setKnown(new Set());setRevision(value=>value+1);}} disabled={!known.size}>아는 능력 {known.size} · 초기화</button><button type="button" onClick={()=>setRevision(value=>value+1)} aria-label="학습 경로 다시 재생">다시 보기</button></div></div>
  <div className={styles.graphLegend}><span>→ 선수 관계</span><button type="button" aria-pressed={showConcepts} onClick={()=>setShowConcepts(value=>!value)}>┄ 개념 연결 {showConcepts?'켜짐':'꺼짐'}</button><span>{network.points.length}개 능력</span></div>
  <div ref={map} className={styles.atlasMap} data-entered={entered} onKeyDown={event=>{if(event.key==='Escape'&&(group||showPlan)){event.preventDefault();close();}}}>
   {!group&&!showPlan?<>
    <svg className={styles.atlasSvg} viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
     <defs><symbol id={glyph} viewBox="0 0 20 20"><path d="M10 1 18 5.5v9L10 19l-8-4.5v-9Z" fill="currentColor" fillOpacity=".18" stroke="currentColor" strokeWidth="1.4"/><circle cx="10" cy="10" r="2" fill="currentColor"/></symbol><marker id={arrow} markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L5 2.5L0 5" fill="none" stroke="context-stroke" strokeWidth="1"/></marker></defs>
     {network.edges.filter(edge=>showConcepts||edge.kind==='prerequisite').map(edge=><path key={edge.id} data-map-edge data-relation-id={edge.id} data-kind={edge.kind} data-from={edge.from} data-to={edge.to} d={pathFor(edge.source,edge.target)} markerEnd={edge.kind==='prerequisite'?`url(#${arrow})`:undefined} className={edge.kind==='conceptual'?styles.conceptEdge:styles.prerequisiteEdge}><title>{edge.reason}</title></path>)}
     <g key={goal+'-'+revision}>
      {network.edges.filter(edge=>activeEdges.has(edge.id)).map(edge=>{const order=activeIds.get(edge.to)??0;return <path key={edge.id} data-route-segment data-relation-id={edge.id} data-from={edge.from} data-to={edge.to} className={styles.atlasRoute} markerEnd={`url(#${arrow})`} pathLength="1" style={{'--delay':`${Math.max(0,order-1)*duration}s`,'--segment-time':`${duration}s`} as CSSProperties} d={pathFor(edge.source,edge.target)}/>;})}
      {network.points.map(point=>{const order=activeIds.get(point.ability.id),isKnown=known.has(point.ability.id);return <g key={point.ability.id} data-ability-node={point.ability.id} data-known={isKnown} data-goal={point.ability.id===goal} onClick={()=>{setOpened(point.groupIndex);setFocused(point.ability);}} className={isKnown?styles.knownNode:order===undefined?styles.atlasIdle:styles.atlasActive} style={{'--arrival':`${Math.max(0,order??0)*duration}s`} as CSSProperties}>
       {order!==undefined&&<circle cx={point.x} cy={point.y} r={point.r+3} className={styles.atlasHalo}/>}
       {point.ability.icon?<image href={point.ability.icon} x={point.x-point.r} y={point.y-point.r} width={point.r*2} height={point.r*2}/>:<use href={`#${glyph}`} x={point.x-point.r} y={point.y-point.r} width={point.r*2} height={point.r*2}/>}
       {point.ability.id===goal&&<g className={styles.atlasStart}><circle cx={point.x} cy={point.y} r={point.r+6}/><text x={point.x} y={point.y-point.r-9} textAnchor="middle">목표</text></g>}
      </g>;})}
     </g>
    </svg>
    {groups.map((item,index)=><button type="button" ref={element=>{groupButtons.current[index]=element;}} className={styles.atlasGroup} key={item.id} style={{left:network.labels[index].x,top:network.labels[index].y,width:network.labels[index].width}} title={item.title} aria-label={item.title+', '+item.abilities.length+'개 능력 자세히 보기'} onClick={()=>{setOpened(index);setFocused(item.abilities[0]??null);}}><span>{item.title}<small>{item.abilities.length}</small></span></button>)}
   </>:showPlan?<div className={styles.atlasDetail} role="region" aria-label="목표까지 학습 순서">
    <header><button type="button" ref={back} onClick={close}><FiArrowLeft aria-hidden="true"/>전체 지도</button><h3>목표까지 필요한 순서</h3></header>
    <p className={styles.relationNote}>아는 능력은 직접 표시해 주세요. 이 화면의 자기확인이며, 진단·수강 기록은 바뀌지 않습니다.</p>
    <ol className={styles.learningPlan}>{plan.order.map(id=>{const ability=abilityCatalogById.get(id)!;const incoming=ABILITY_RELATIONS.filter(edge=>edge.kind==='prerequisite'&&edge.to===id);return <li key={id} data-plan-ability={id}><div><span>{ability.subjectTitle}{plan.ready.includes(id)?' · 먼저 학습 가능':''}</span><strong><LessonText text={ability.label} authored/></strong><p><LessonText text={ability.text} authored/></p>{incoming.length>0&&<details><summary>먼저 필요한 능력 {incoming.length}</summary><ul>{incoming.map(edge=><li key={edge.id}><LessonText text={abilityCatalogById.get(edge.from)!.label} authored/> — {edge.reason}</li>)}</ul></details>}</div><div className={styles.planActions}><button type="button" onClick={()=>toggleKnown(id)}>이미 알아요</button>{ability.subject!==subject&&<Link href={'/subjects/'+ability.subject+'#abilities'}>해당 과목 ↗</Link>}</div></li>;})}</ol>
    {!plan.order.length&&<p className={styles.relationNote}>목표 능력을 이미 안다고 표시했습니다. 다른 목표를 선택하거나 표시를 초기화할 수 있어요.</p>}
   </div>:group&&<div className={`${styles.atlasDetail} ${styles.relationDetail}`} role="region" aria-label={group.title+' 능력 목록'}>
    <header><button type="button" ref={back} onClick={close}><FiArrowLeft aria-hidden="true"/>전체 지도</button>{group.cover&&<Image className={styles.unitCover} src={group.cover} alt="" width={96} height={54}/>}<h3>{group.title}<small>{group.abilities.length}</small></h3></header>
    <div className={styles.relationBody}><div className={styles.atlasAbilityGrid}>{group.abilities.map(ability=><button type="button" key={ability.id} aria-pressed={focused?.id===ability.id} onClick={()=>setFocused(ability)}>{ability.icon?<Image src={ability.icon} alt="" width={36} height={36} unoptimized/>:<FiHexagon aria-hidden="true"/>}<span><LessonText text={ability.label} authored/>{known.has(ability.id)&&' ✓'}</span></button>)}</div>
    {focused&&<div className={styles.relationInfo} aria-live="polite"><strong><LessonText text={focused.label} authored/></strong><p><LessonText text={focused.text} authored/></p><div className={styles.planActions}><button type="button" onClick={()=>chooseGoal(focused.id)}>이 능력을 목표로</button><button type="button" aria-pressed={known.has(focused.id)} onClick={()=>toggleKnown(focused.id)}>{known.has(focused.id)?'아는 능력 표시 취소':'이미 알아요'}</button></div>
     <h4>먼저 필요한 능력</h4>{parents.length?<ul>{parents.map(edge=>{const parent=abilityCatalogById.get(edge.from)!;return <li key={edge.id}><strong><LessonText text={parent.label} authored/>{parent.subject!==subject&&<small> · {parent.subjectTitle}</small>}</strong><p>{edge.reason}</p>{edge.reference&&<a href={edge.reference} target="_blank" rel="noreferrer">참고 설명 ↗</a>}</li>;})}</ul>:<p>등록된 선수 관계가 없는 도입 능력입니다. 필요한 기초까지 모두 없다는 뜻은 아닙니다.</p>}
     {related.length>0&&<details><summary>개념적으로 연결된 능력 {related.length}</summary><ul>{related.map(edge=><li key={edge.id}><strong><LessonText text={abilityCatalogById.get(edge.from===focused.id?edge.to:edge.from)!.label} authored/></strong><p>{edge.reason}</p></li>)}</ul></details>}
     <p className={styles.relationNote}>능력 설명을 기준으로 작성한 관계입니다. 교수 검수와 실제 학습 데이터 검증은 아직 진행되지 않았습니다.</p>
    </div>}</div>
   </div>}
  </div>
  <div className={styles.atlasFooter}><span>능력을 눌러 관계·근거 확인</span><button type="button" ref={planButton} onClick={()=>{setOpened(null);setFocused(null);setShowPlan(true);}}>학습 순서 {plan.order.length}{external.length>0?` · 다른 과목 ${external.length}`:''} ↗</button></div>
 </div>;
}

