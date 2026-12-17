'use client';
import Image from 'next/image';
import {useMemo,useState,useTransition} from 'react';
import AdminPageHeader from '../../AdminPageHeader';
import {GENDER_LABEL,type Persona} from '@/lib/learn/professors/personas';
import type {ProfessorPortrait,ProfessorVoice} from '@/lib/learn/professors/schema';
import {DEFAULT_VOICE_SETTINGS} from '@/lib/learn/professors/schema';
import {voicePrompt,voiceSample} from '@/lib/learn/professors/voice-design';
import {professorIntroVoice} from '@/lib/learn/professors/audio-assets';
import {professorColor} from '@/lib/learn/professors/colors';
import {musicPrompt} from '@/lib/learn/professors/music-prompts';
import {savePersona,saveVoice} from './actions';
import {professorCover,shippedBackground} from '@/lib/learn/professors/assets';
import styles from './professors.module.css';

export interface RegistryStatus{voice:ProfessorVoice|null;background:boolean;music:boolean;musicMain?:string|null;musicBgm?:string|null;lessons:number;updatedAt:string;cardVersion:string|null;portrait:ProfessorPortrait|null}
interface Props{professors:Persona[];subjects:Record<string,string>;status:Record<string,RegistryStatus>;unassigned:string[];initial?:string}

const LIST_FIELDS=[['wrong_answers','조건부 오답 예시'],['humor','유머 예시'],['relations','관계 대사 예시'],['tastes','허용 취향']] as const;
const TEXT_FIELDS=[['voice_tone','말투'],['endings','종결어미와 학생 호칭'],['method','수업 행동'],['signature_line','대표 대사'],['limit','스스로 알아채는 한계'],['self_correction','자기 교정'],['never','하지 않는 것'],['emblem_spot','공통 문양 위치']] as const;
const LOOK_FIELDS=[['body','체형'],['face_hair','얼굴·머리'],['outfit','옷'],['gesture','몸짓']] as const;

const tone=styles.tone;
/** 교수 색을 CSS 변수로 내려 준다. 밝은·어두운 테마의 선택은 CSS(.tone)가 한다. */
const toneVars=(id:string)=>{const c=professorColor(id);return (c?{'--c-light':c.light,'--c-dark':c.dark}:{}) as React.CSSProperties;};
function Check({on,label}:{on:boolean;label:string}){return <span className={on?styles.chipOn:styles.chip}>{on?'✓ ':''}{label}</span>;}
/** 초상화는 4:5 원본을 그대로 쓰고 자르기는 표시(object-fit)로만 한다. 없으면 교수 색 점. */
function Avatar({portrait:p}:{portrait?:ProfessorPortrait|null}){
 return p?<Image src={p.src} width={p.width} height={p.height} sizes="32px" alt="" className={styles.avatar}/>:<span className={styles.dot}/>;
}
function Portrait({portrait:p,name}:{portrait?:ProfessorPortrait|null;name:string}){
 return p?<Image src={p.src} width={p.width} height={p.height} sizes="(max-width: 640px) 112px, 160px" alt={`${name} 교수 초상화`} className={styles.portrait} priority/>:null;
}

/** 강의 커버(16:9)와 강의실 미리보기. 제목은 이미지에 굽지 않고 HTML 글자로 얹는다. 이미지는 장식이라 alt는 비운다. */
function LectureAssets({id,name,subject,registered,background}:{id:string;name:string;subject:string;registered:boolean;background:boolean}){
 const cover=professorCover(id),files=!!shippedBackground(id),preview=(theme:'light'|'dark')=>`/admin/learn/professors/preview?p=${encodeURIComponent(id)}&theme=${theme}`;
 return <section className={styles.assets} aria-label="강의 커버와 강의실">
  <div className={styles.assetCol}>
   <h3>강의 커버</h3>
   {cover?<figure className={styles.cover}>
    <Image src={cover.src} width={cover.width} height={cover.height} sizes="(max-width: 640px) calc(100vw - 88px), 440px" alt="" className={styles.coverImage}/>
    <figcaption className={styles.coverText}><span>{subject}</span><strong>{name} 교수</strong></figcaption>
   </figure>:<p className={styles.muted}>커버 파일이 없습니다.</p>}
   {cover&&<p className={styles.muted}><code>{cover.src}</code> · 1664×936. 학습자 화면에는 아직 커버 자리가 없어 여기에서만 보입니다.</p>}
  </div>
  <div className={styles.assetCol}>
   <h3>강의실 미리보기</h3>
   <p className={styles.muted}>데모 강의를 이 교수의 강의 배경으로 엽니다. 테마는 열린 화면에서도 바꿀 수 있고, 가로·세로는 창 방향을 따릅니다.</p>
   {files?<div className={styles.actions}><a className={styles.button} href={preview('light')} target="_blank" rel="noopener">라이트로 열기</a><a className={styles.button} href={preview('dark')} target="_blank" rel="noopener">다크로 열기</a></div>:<p className={styles.muted}>배경 파일이 없어 기본 배경으로만 열립니다.</p>}
   <p className={styles.muted}>{background?'등록부에 배경이 들어 있습니다.':'등록부(background)에는 아직 없습니다. 미리보기는 저장소의 배경 파일로 보여 줍니다.'} {registered?'등록된 교수라 등록부에 배경이 있으면 실제 강의에도 나옵니다.':'미등록 교수라 실제 강의에는 나오지 않습니다.'}</p>
  </div>
 </section>;
}

export function ProfessorsAdmin({professors,subjects,status:initialStatus,unassigned,initial}:Props){
 const [list,setList]=useState(professors);
 const [status,setStatus]=useState(initialStatus);
 const [selected,setSelected]=useState(list.some(p=>p.id===initial)?initial!:list[0]?.id);
 const [editing,setEditing]=useState(false);
 const persona=list.find(p=>p.id===selected);
 const select=(id:string)=>{setSelected(id);setEditing(false);const url=new URL(window.location.href);url.searchParams.set('p',id);window.history.replaceState(null,'',url);};
 const downloadFile=()=>{const blob=new Blob([JSON.stringify(list,null,1)+'\n'],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='learn_professors.json';a.click();URL.revokeObjectURL(a.href);};
 const versions=[...new Set(Object.values(status).map(s=>s.cardVersion).filter(Boolean))];
 return <section className={styles.page}>
  <AdminPageHeader title="교수진" description={`과목별 교수 등록부와 페르소나${versions.length?` · 카드 v${versions.join(', v')}`:''}`} actions={<button type="button" className={styles.button} onClick={downloadFile}>JSON 내려받기</button>}/>
  <p className={styles.notice}>
   이 표(learn_professors)가 교수 등록부입니다. <b>등록됨</b>인 교수만 새 강의 버전에 교수와 목소리로 찍힙니다. 학습자 화면에는 <b>이름·담당·공개 소개</b>만 나갑니다. 성별·나이·외형은 배경 이미지용이고, 나머지는 대본 작성용 내부 정보입니다.
   {unassigned.length>0&&<> 교수가 없는 과목: {unassigned.join(', ')}.</>}
  </p>
  <div className={styles.tableWrap}><table className={styles.table}>
   <thead><tr><th>교수</th><th>과목</th><th>성별 · 보이는 나이</th><th>목소리 결</th><th>등록부</th><th>자산</th><th>강의</th></tr></thead>
   <tbody>{list.map(p=>{const s=status[p.id];return <tr key={p.id} className={`${tone} ${p.id===selected?styles.current:''}`} style={toneVars(p.id)} onClick={()=>select(p.id)}>
    <td><button type="button" className={styles.nameButton} onClick={event=>{event.stopPropagation();select(p.id);}} aria-current={p.id===selected}><Avatar portrait={s?.portrait}/>{p.name}</button></td>
    <td>{subjects[p.subject_id]??p.subject_id}</td>
    <td>{GENDER_LABEL[p.gender]} · {p.apparent_age}</td>
    <td>{p.voice_tone.split('.')[0]}</td>
    <td>{p.registered?<span className={styles.chipOn}>등록됨</span>:<span className={styles.chip}>미등록</span>}</td>
    <td className={styles.chips}><Check on={!!s?.voice} label="목소리"/><Check on={!!s?.background} label="배경"/><Check on={!!s?.music} label="음악"/></td>
    <td>{s?.lessons??0}</td>
   </tr>;})}</tbody>
  </table></div>
  {persona&&(editing
   ?<PersonaForm key={persona.id} persona={persona} updatedAt={status[persona.id]?.updatedAt??''} subject={subjects[persona.subject_id]} onCancel={()=>setEditing(false)} onSaved={(next,updatedAt)=>{setList(all=>all.map(p=>p.id===next.id?next:p));setStatus(all=>({...all,[next.id]:{...all[next.id],updatedAt}}));setEditing(false);}}/>
   :<PersonaView persona={persona} subject={subjects[persona.subject_id]} status={status[persona.id]} onEdit={()=>setEditing(true)} onVoiceSaved={(voice,updatedAt)=>setStatus(all=>({...all,[persona.id]:{...all[persona.id],voice,updatedAt}}))}/>)}
 </section>;
}

function Block({title,children}:{title:string;children:React.ReactNode}){return <div className={styles.block}><h3>{title}</h3>{children}</div>;}
function Lines({items}:{items:string[]}){return items.length?<ul>{items.map((x,i)=><li key={i}>{x}</li>)}</ul>:<p className={styles.muted}>없음</p>;}

/** 붙여 넣을 글 한 덩이와 복사 버튼. */
function Copyable({label,text,note}:{label:string;text:string;note?:string}){
 const [copied,setCopied]=useState(false);
 const copy=async()=>{try{await navigator.clipboard.writeText(text);setCopied(true);setTimeout(()=>setCopied(false),1500);}catch{setCopied(false);}};
 return <div className={styles.copyable}>
  <div className={styles.copyHead}><h4>{label} <span className={styles.count}>{text.length}자</span></h4><button type="button" className={styles.button} onClick={copy}>{copied?'복사됨':'복사'}</button></div>
  <p className={styles.promptText}>{text}</p>
  {note&&<p className={styles.muted}>{note}</p>}
 </div>;
}
const VOICE_NUMBERS=[['stability','안정성',0,1],['similarity_boost','유사도',0,1],['style','스타일',0,1],['speed','속도',.7,1.2]] as const;
/** 목소리: ElevenLabs 음성 디자인에 넣을 글과, 만들어진 voice id를 등록부에 넣는 입력. */
function VoiceSection({persona:p,status,onSaved}:{persona:Persona;status?:RegistryStatus;onSaved?:(voice:ProfessorVoice|null,updatedAt:string)=>void}){
 const saved=status?.voice??null,introVoice=professorIntroVoice(p.id);
 const [draft,setDraft]=useState({id:saved?.id??'',...DEFAULT_VOICE_SETTINGS,...(saved?{stability:saved.stability,similarity_boost:saved.similarity_boost,style:saved.style,speed:saved.speed}:{})});
 const [message,setMessage]=useState<{error?:boolean;text:string}>();
 const [pending,start]=useTransition();
 const save=(voice:ProfessorVoice|null)=>{setMessage(undefined);start(async()=>{const result=await saveVoice(p.id,voice,status?.updatedAt??'');
  if(result.error||!result.updatedAt)setMessage({error:true,text:result.error??'저장하지 못했습니다.'});
  else{onSaved?.(result.voice??null,result.updatedAt);if(!result.voice)setDraft({id:'',...DEFAULT_VOICE_SETTINGS});setMessage({text:result.voice?'저장했습니다.':'목소리를 비웠습니다.'});}});};
 const submit=(event:React.FormEvent)=>{event.preventDefault();save({...draft,id:draft.id.trim()});};
 return <section className={styles.voice} aria-label="목소리">
  {introVoice&&<div className={`${styles.player} ${styles.wide}`}><h4>강의 소개 음성 <span className={styles.count}>약 {introVoice.seconds}초</span></h4><audio controls preload="none" src={introVoice.src}/><p className={styles.muted}><code>{introVoice.src}</code> · 이 교수가 자기 과목을 소개하는 음성입니다. 학습자 화면에는 아직 트는 자리가 없어 여기에서만 들립니다.</p></div>}
  <div className={styles.assetCol}>
   <h3><span className={styles.step}>1</span>ElevenLabs 음성 디자인에 붙여 넣기</h3>
   <Copyable label="음성 설명" text={voicePrompt(p)} note="카드의 성별·보이는 나이와 말투에서 만든 글입니다. ElevenLabs의 Voice Design 설명 칸에 붙여 넣습니다."/>
   <Copyable label="강의 소개 스크립트 (미리 듣기 글)" text={voiceSample(p)} note="교수가 자기 과목을 소개하는 스크립트입니다. 소개 음성도 이 글로 만듭니다. 대괄호 안은 웃음·쉼 같은 비언어 표시(v3 이후 모델용)입니다. 미리 듣기 글을 자동 생성하지 말고 이 글을 붙여 넣어야 한국어로 들립니다."/>
  </div>
  <form className={styles.assetCol} onSubmit={submit}>
   <h3><span className={styles.step}>2</span>만든 voice id 입력</h3>
   <p className={styles.muted}>{saved?<>지금 <code>{saved.id}</code></>:'지금은 없습니다(기본 목소리).'} {p.registered?'등록된 교수라 저장한 뒤 만드는 새 강의 버전부터 이 목소리가 찍힙니다.':'미등록 교수라 저장만 되고 강의에는 쓰이지 않습니다.'} 이미 만든 강의 버전의 음성은 바뀌지 않습니다.</p>
   <label className={styles.field}>voice id<input value={draft.id} onChange={e=>setDraft(d=>({...d,id:e.target.value}))} placeholder="ElevenLabs에서 만든 목소리의 ID" autoComplete="off" spellCheck={false} required pattern="[A-Za-z0-9]{8,64}"/></label>
   <div className={styles.row4}>{VOICE_NUMBERS.map(([k,label,min,max])=><label key={k} className={styles.field}>{label} ({min}~{max})<input type="number" step="0.05" min={min} max={max} value={draft[k]} onChange={e=>setDraft(d=>({...d,[k]:e.target.valueAsNumber}))} required/></label>)}</div>
   {message&&<p className={message.error?styles.warn:styles.muted} role={message.error?'alert':'status'}>{message.text}</p>}
   <div className={styles.actions}><button type="submit" className={styles.primary} disabled={pending}>{pending?'저장 중…':'목소리 저장'}</button>{saved&&<button type="button" className={styles.button} disabled={pending} onClick={()=>save(null)}>비우기</button>}</div>
  </form>
 </section>;
}

/** 배경음악: Suno Simple 모드에 한 덩어리로 넣는 인트로·학습 BGM 글. 곡을 등록부에 넣는 기능은 아직 없다. */
function MusicSection({id,main,bgm}:{id:string;main?:string|null;bgm?:string|null}){
 const m=musicPrompt(id);
 if(!m)return null;
 return <section className={styles.voice} aria-label="배경음악">
  <div className={styles.assetCol}>
   <h3>강의 인트로 화면 음악</h3>
   {main?<div className={styles.player}><h4>등록부의 곡</h4><audio controls preload="none" src={main}/><p className={styles.muted}><code>{main}</code></p></div>:<p className={styles.muted}>등록부에 넣은 곡이 아직 없습니다.</p>}
   <Copyable label="Suno에 넣을 글" text={m.intro} note="강의 커버와 함께 나오는 곡입니다. 주제가 크게 올라가는 부분이 들어가도록 8~12초를 잘라 씁니다."/>
  </div>
  <div className={styles.assetCol}>
   <h3>학습 배경음악 (강의 BGM)</h3>
   {bgm?<div className={styles.player}><h4>등록부의 곡</h4><audio controls preload="none" src={bgm}/><p className={styles.muted}><code>{bgm}</code></p></div>:<p className={styles.muted}>등록부에 넣은 곡이 아직 없습니다. 강의 중에는 인트로 곡을 씁니다.</p>}
   <Copyable label="Suno에 넣을 글" text={m.bgm} note="강의 중 말소리 밑에 까는 곡입니다. 2분 이상이고 끝까지 조용한 것을 고른 뒤, 실제 강의 음성과 겹쳐 들어 봅니다."/>
  </div>
  <p className={`${styles.muted} ${styles.wide}`}>Suno의 Simple 모드에 글을 통째로 붙여 넣고 Instrumental을 켭니다. 제목은 글 첫머리에서 지정하지만, 다르게 붙으면 곡 메뉴에서 고칩니다. 원하지 않는 악기가 계속 섞이면 Custom 모드의 제외 칸에 그 악기를 넣습니다. 등록부(music)는 인트로 곡(main)과 강의 배경음악(bgm)을 담습니다. 만든 곡을 여기서 올리는 기능은 아직 없습니다.</p>
 </section>;
}

const TABS=[['card','외형·말투'],['lines','대사'],['props','소품·취향'],['voice','목소리'],['music','배경음악'],['assets','커버·강의실']] as const;
type Tab=typeof TABS[number][0];
/** 교수 한 명의 상세. 정보가 많아 탭으로 나눈다. 탭을 바꿔도 입력 중인 값이 남도록 안 보이는 탭은 hidden으로만 가린다. 바탕은 그 교수의 강의 배경이다. */
function PersonaView({persona:p,subject,status,onEdit,onVoiceSaved}:{persona:Persona;subject?:string;status?:RegistryStatus;onEdit?:()=>void;onVoiceSaved?:(voice:ProfessorVoice|null,updatedAt:string)=>void}){
 const [tab,setTab]=useState<Tab>('card');
 const color=professorColor(p.id),bg=shippedBackground(p.id),scene=bg?{'--bg-light':`url("${bg.light}")`,'--bg-dark':`url("${bg.dark}")`} as React.CSSProperties:undefined;
 const move=(event:React.KeyboardEvent)=>{const step=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;if(!step)return;event.preventDefault();
  const next=TABS[(TABS.findIndex(([k])=>k===tab)+step+TABS.length)%TABS.length][0];setTab(next);document.getElementById(`professor-tab-${next}`)?.focus();};
 const panel=(key:Tab,children:React.ReactNode)=><div role="tabpanel" id={`professor-panel-${key}`} aria-labelledby={`professor-tab-${key}`} hidden={tab!==key} className={styles.panel}>{children}</div>;
 return <article className={`${styles.detail} ${styles.scene} ${tone}`} style={{...toneVars(p.id),...scene}}>
  <header className={styles.detailHead}>
   <div className={styles.headMain}><Portrait portrait={status?.portrait} name={p.name}/><div><div className={styles.subject}>{subject??p.subject_id}</div><h2>{p.name}</h2><p className={styles.intro}>{p.intro}</p>
    <p className={styles.facts}>
     <span className={p.registered?styles.chipOn:styles.chip}>{p.registered?'등록됨':'미등록'}</span>
     <span className={styles.chip}>{GENDER_LABEL[p.gender]} · {p.apparent_age}</span>
     <Check on={!!status?.voice} label="목소리"/><Check on={!!status?.background} label="배경"/><Check on={!!status?.music} label="음악"/>
     {color&&<><span className={styles.chip}><span className={styles.swatch} style={{background:color.light}}/>{color.name} <code>{color.light}</code></span><span className={styles.chip}><span className={styles.swatch} style={{background:color.dark}}/>다크 <code>{color.dark}</code></span></>}
    </p>
    <p className={styles.muted}>{p.registered?'등록부에 올라 있습니다.':'등록부에 없습니다. 이 과목의 새 강의에는 교수가 찍히지 않습니다.'} 마지막 수정 {status?.updatedAt?new Date(status.updatedAt).toLocaleString('ko-KR'):'-'}</p>
   </div></div>
   {onEdit&&<button type="button" className={styles.button} onClick={onEdit}>편집</button>}
  </header>
  <div role="tablist" aria-label={`${p.name} 교수 정보`} className={styles.tabs} onKeyDown={move}>
   {TABS.map(([key,label])=><button key={key} type="button" role="tab" id={`professor-tab-${key}`} aria-selected={tab===key} aria-controls={`professor-panel-${key}`} tabIndex={tab===key?0:-1} className={tab===key?styles.tabOn:styles.tab} onClick={()=>setTab(key)}>{label}</button>)}
  </div>
  {panel('card',<div className={styles.columns}>
   <Block title="외형"><dl className={styles.rows}>{LOOK_FIELDS.map(([k,label])=><div key={k}><dt>{label}</dt><dd>{p.look[k]}</dd></div>)}</dl></Block>
   <Block title="말투와 수업"><dl className={styles.rows}>{TEXT_FIELDS.filter(([k])=>k!=='signature_line'&&k!=='self_correction'&&k!=='emblem_spot'&&p[k]).map(([k,label])=><div key={k}><dt>{label}</dt><dd>{p[k]}</dd></div>)}</dl></Block>
  </div>)}
  {panel('lines',<>
   <div className={styles.pair}>
    <figure className={styles.hero}><figcaption>대표 대사</figcaption><blockquote>{p.signature_line}</blockquote></figure>
    <figure className={styles.hero}><figcaption>자기 교정 <span>강의당 최대 1회</span></figcaption><blockquote>{p.self_correction}</blockquote></figure>
   </div>
   <div className={styles.columns}>{LIST_FIELDS.filter(([k])=>k!=='tastes').map(([k,label])=><Block key={k} title={`${label} · ${p[k].length}`}>{p[k].length?<ul className={styles.quotes}>{p[k].map((x,i)=><li key={i}>{x}</li>)}</ul>:<p className={styles.muted}>없음</p>}</Block>)}</div>
  </>)}
  {panel('props',<>
   <div className={styles.propGrid}>{p.props.map((x,i)=><div key={i} className={styles.block}><h3>{x.name}</h3><dl className={styles.rows}><div><dt>하는 일</dt><dd>{x.does}</dd></div><div><dt>하지 않는 일</dt><dd>{x.not}</dd></div></dl></div>)}</div>
   <div className={styles.columns}>
    <Block title="허용 취향"><Lines items={p.tastes}/></Block>
    {p.emblem_spot&&<Block title="공통 문양 위치"><p className={styles.pre}>{p.emblem_spot}</p></Block>}
    {p.notes?.map((n,i)=><Block key={i} title={n.title}><p className={styles.pre}>{n.text}</p></Block>)}
   </div>
  </>)}
  {panel('voice',<VoiceSection key={p.id+(status?.voice?.id??'')} persona={p} status={status} onSaved={onVoiceSaved}/>)}
  {panel('music',musicPrompt(p.id)?<MusicSection id={p.id} main={status?.musicMain} bgm={status?.musicBgm}/>:<p className={styles.muted}>이 교수의 배경음악 글이 아직 없습니다.</p>)}
  {panel('assets',<LectureAssets id={p.id} name={p.name} subject={subject??p.subject_id} registered={p.registered} background={!!status?.background}/>)}
 </article>;
}

const toLines=(v:string)=>v.split('\n').map(x=>x.trim()).filter(Boolean);
function PersonaForm({persona,updatedAt,subject,onCancel,onSaved}:{persona:Persona;updatedAt:string;subject?:string;onCancel:()=>void;onSaved:(p:Persona,updatedAt:string)=>void}){
 const [draft,setDraft]=useState(persona);
 const [props,setProps]=useState(persona.props.map(x=>`${x.name} | ${x.does} | ${x.not}`).join('\n'));
 const [lists,setLists]=useState(Object.fromEntries(LIST_FIELDS.map(([k])=>[k,persona[k].join('\n')])) as Record<typeof LIST_FIELDS[number][0],string>);
 const [error,setError]=useState<string>();
 const [pending,start]=useTransition();
 const set=<K extends keyof Persona>(k:K,v:Persona[K])=>setDraft(d=>({...d,[k]:v}));
 const built=useMemo(()=>({...draft,...Object.fromEntries(LIST_FIELDS.map(([k])=>[k,toLines(lists[k])])),
  props:toLines(props).map(line=>{const [name='',does='',not='']=line.split('|').map(x=>x.trim());return {name,does,not};})}) as Persona,[draft,lists,props]);
 const submit=(event:React.FormEvent)=>{event.preventDefault();setError(undefined);start(async()=>{const result=await savePersona(built,updatedAt);if(result.error)setError(result.error);else if(result.persona&&result.updatedAt)onSaved(result.persona,result.updatedAt);});};
 const area=(value:string,onChange:(v:string)=>void,rows=2)=><textarea value={value} rows={rows} onChange={e=>onChange(e.target.value)}/>;
 return <form className={`${styles.detail} ${tone}`} style={toneVars(persona.id)} onSubmit={submit}>
  <header className={styles.detailHead}>
   <div><div className={styles.subject}>{subject??persona.subject_id} · {persona.id}</div><h2>{persona.name} 편집</h2></div>
   <div className={styles.actions}><button type="button" className={styles.button} onClick={onCancel} disabled={pending}>취소</button><button type="submit" className={styles.primary} disabled={pending}>{pending?'저장 중…':'저장'}</button></div>
  </header>
  {error&&<p className={styles.warn} role="alert">{error}</p>}
  <p className={styles.muted}>저장하면 Supabase의 learn_professors 행이 바로 바뀝니다. 담당 과목·id·배경·음악은 여기서 바꾸지 않습니다. 목소리는 편집 화면 밖의 ‘등록부의 목소리’ 칸에서 따로 저장합니다.</p>
  <div className={styles.columns}>
   <Block title="기본">
    <label className={styles.check}><input type="checkbox" checked={draft.registered} onChange={e=>set('registered',e.target.checked)}/>등록부에 올림 (새 강의 버전에 이 교수를 찍음)</label>
    <label>이름<input value={draft.name} onChange={e=>set('name',e.target.value)}/></label>
    <label>공개 소개{area(draft.intro,v=>set('intro',v))}</label>
    <div className={styles.row2}>
     <label>성별<select value={draft.gender} onChange={e=>set('gender',e.target.value as Persona['gender'])}><option value="female">여성</option><option value="male">남성</option></select></label>
     <label>보이는 나이<input value={draft.apparent_age} onChange={e=>set('apparent_age',e.target.value)}/></label>
    </div>
    {LOOK_FIELDS.map(([k,label])=><label key={k}>{label}{area(draft.look[k],v=>set('look',{...draft.look,[k]:v}))}</label>)}
   </Block>
   <Block title="말투·수업·대사">
    {TEXT_FIELDS.map(([k,label])=><label key={k}>{label}{area(draft[k]??'',v=>set(k,v),3)}</label>)}
   </Block>
   <Block title="예시 목록 (한 줄에 하나)">
    {LIST_FIELDS.map(([k,label])=><label key={k}>{label}{area(lists[k],v=>setLists(l=>({...l,[k]:v})),4)}</label>)}
   </Block>
   <Block title="소품 (이름 | 하는 일 | 하지 않는 일)">
    {area(props,setProps,5)}
    <p className={styles.muted}>카드 규칙: 소품에 감지·예측·판정·변형 기능을 주지 않습니다. 새 소품·과거·출신을 지어내지 않습니다.</p>
   </Block>
  </div>
 </form>;
}
