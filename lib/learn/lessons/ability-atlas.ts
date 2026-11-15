import {ABILITIES,abilityRefs,abilityIconSrc} from './abilities';
import {MASTER,type LessonState} from './master';
export type AtlasAbility={id:string;order:number;text:string;label:string|null;icon:string|null;lessons:{id:string;title:string;kind:string;status:string;published:boolean}[];concepts:string[];legacy:string[]};
export type AtlasTopic={key:string;title:string;abilities:AtlasAbility[]};
export type AtlasUnit={id:string;no:number;title:string;topics:AtlasTopic[]};
export type AtlasSubject={id:string;title:string;optional:boolean;units:AtlasUnit[];totals:{abilities:number;taught:number;icons:number}};
export type Atlas={subjects:AtlasSubject[];totals:AtlasSubject['totals']};
export function buildAtlas(states:LessonState[],icons?:ReadonlySet<string>):Atlas {
 const lessons=new Map(states.map(s=>[s.id,s]));
 const topics=new Map<string,AtlasAbility[]>();
 for(const ability of ABILITIES){
  const list=topics.get(ability.topic)??[],refs=abilityRefs(ability.id);
  list.push({id:ability.id,order:list.length+1,text:ability.text,label:ability.label??null,icon:abilityIconSrc(ability.id,icons),concepts:refs.concepts,legacy:refs.legacy.map(r=>r.source+' '+r.id),lessons:refs.lessons.map(id=>{const state=lessons.get(id);return {id,title:state?.title??id,kind:state?.kind??'unknown',status:state?.status??'missing',published:state?.published!=null};})});
  topics.set(ability.topic,list);
 }
 const count=(abilities:AtlasAbility[])=>({abilities:abilities.length,taught:abilities.filter(a=>a.lessons.length>0).length,icons:abilities.filter(a=>a.icon).length});
 const subjects=MASTER.map(s=>{const units=s.units.map(u=>({id:u.id,no:u.no,title:u.title,topics:u.topics.map(t=>({key:t.key,title:t.title,abilities:topics.get(t.key)??[]})).filter(t=>t.abilities.length)})).filter(u=>u.topics.length);return {id:s.id,title:s.title,optional:s.optional,units,totals:count(units.flatMap(u=>u.topics.flatMap(t=>t.abilities)))};});
 return {subjects,totals:subjects.reduce((sum,s)=>({abilities:sum.abilities+s.totals.abilities,taught:sum.taught+s.totals.taught,icons:sum.icons+s.totals.icons}),{abilities:0,taught:0,icons:0})};
}
