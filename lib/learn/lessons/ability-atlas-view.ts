import type {Atlas,AtlasAbility,AtlasSubject} from './ability-atlas';
export type AtlasView='all'|'taught'|'untaught'|'noicon';
export type AtlasIndexEntry={id:string;subject:string;label:string|null;text:string};
export type SubjectTab=Pick<AtlasSubject,'id'|'title'|'optional'|'totals'>;
export const atlasView=(value?:string):AtlasView=>['taught','untaught','noicon'].includes(value??'')?value as AtlasView:'all';
export const atlasMatches=(ability:AtlasAbility,view:AtlasView)=>view==='taught'?ability.lessons.length>0:view==='untaught'?ability.lessons.length===0:view==='noicon'?!ability.icon:true;
export function filterAtlasSubject(subject:AtlasSubject,view:AtlasView):AtlasSubject {
 return {...subject,units:subject.units.map(u=>({...u,topics:u.topics.map(t=>({...t,abilities:t.abilities.filter(a=>atlasMatches(a,view))})).filter(t=>t.abilities.length)})).filter(u=>u.topics.length)};
}
export function atlasPageData(atlas:Atlas,requested?:string,active?:string){
 const selected=atlasHits(atlas).find(hit=>hit.ability.id===active);
 const subject=atlas.subjects.find(s=>s.id===(selected?.subject.id??requested))??atlas.subjects.find(s=>s.id==='basic')!;
 const subjects:SubjectTab[]=atlas.subjects.map(({id,title,optional,totals})=>({id,title,optional,totals}));
 const index:AtlasIndexEntry[]=atlas.subjects.flatMap(s=>s.units.flatMap(u=>u.topics.flatMap(t=>t.abilities.map(a=>({id:a.id,subject:s.id,label:a.label,text:a.text})))));
 return {subject,subjects,index,totals:atlas.totals,activeId:selected?.ability.id??null};
}

export type AtlasHit={ability:AtlasAbility;subject:{id:string;title:string};unit:{id:string;title:string};topic:{key:string;title:string}};
export type AtlasSearch={items:AtlasHit[];total:number};
export function atlasHits(atlas:Atlas):AtlasHit[]{return atlas.subjects.flatMap(s=>s.units.flatMap(u=>u.topics.flatMap(t=>t.abilities.map(ability=>({ability,subject:{id:s.id,title:s.title},unit:{id:u.id,title:u.title},topic:{key:t.key,title:t.title}})))));}
export function searchAtlas(atlas:Atlas,query:string,view:AtlasView):AtlasSearch{
 const word=query.trim().toLocaleLowerCase();
 const hits=atlasHits(atlas).filter(hit=>atlasMatches(hit.ability,view)&&[hit.ability.id,hit.ability.label??'',hit.ability.text].some(text=>text.toLocaleLowerCase().includes(word)));
 return {total:hits.length,items:hits.slice(0,200)};
}
