import abilityData from '@/content/curricula/abilities.json';
import master from '@/content/curricula/master.json';
import {prerequisiteRules,advancedPrerequisiteRules,higherPrerequisiteRules,foundationPrerequisiteRules,conceptualRules} from '@/content/curricula/ability-prerequisites';
export type AbilityRelation={id:string;from:string;to:string;kind:'prerequisite'|'conceptual';reason:string;basis:'content-authored'|'shared-topic';reference?:string};
export const RELATION_VERSION='content-authored-v1';
const topicInfo=new Map(master.subjects.flatMap(subject=>subject.units.flatMap(unit=>unit.topics.map(topic=>[topic.key,{subject:subject.id,subjectTitle:subject.title,title:topic.title}] as const))));
export const ABILITY_CATALOG=abilityData.abilities.map(ability=>({...ability,label:ability.label??ability.text.replace(/\$$/,'').replace(/할 수 있다\.$/,'').replace(/수 있다\.$/,''),subject:topicInfo.get(ability.topic)!.subject,subjectTitle:topicInfo.get(ability.topic)!.subjectTitle}));
export const abilityCatalogById=new Map(ABILITY_CATALOG.map(ability=>[ability.id,ability]));
function parseRules(text:string,kind:AbilityRelation['kind']):AbilityRelation[]{
 return text.trim().split('\n').filter(line=>line.trim()).flatMap(line=>{
  const [pair,reason]=line.split('|'),[from,to]=pair.split('>');
  if(!reason||!from||!to)throw new Error('Malformed ability relation: '+line);
  return from.trim().split(',').flatMap(source=>to.trim().split(',').map(target=>{
   const a='a.'+source.trim(),b='a.'+target.trim();return {id:kind+':'+a+'>'+b,from:a,to:b,kind,reason:reason.trim(),basis:'content-authored' as const};
  }));
 });
}
const authored=[...parseRules([prerequisiteRules,advancedPrerequisiteRules,higherPrerequisiteRules,foundationPrerequisiteRules].join('\n'),'prerequisite'),...parseRules(conceptualRules,'conceptual')];
const references:Record<string,string>={
 'a.basic.poly.factor.05>a.basic.eq.solve.01':'https://openstax.org/books/college-algebra-2e/pages/2-5-quadratic-equations',
 'a.basic.func.comp.02>a.der.rules.05':'https://openstax.org/books/calculus-volume-1/pages/3-6-the-chain-rule',
 'a.der.rules.05>a.integ-01.s2.01':'https://openstax.org/books/calculus-volume-2/pages/1-5-substitution',
 'a.multi-02.s2.01>a.multi-02.s2.02':'https://openstax.org/books/calculus-volume-3/pages/4-6-directional-derivatives-and-the-gradient',
};
// A sparse, undirected representation of the explicit shared-topic classification.
// The first node is only a visual representative, not a prerequisite or a ranked concept.
const shared:AbilityRelation[]=[];
for(const [topic,info] of topicInfo){const nodes=ABILITY_CATALOG.filter(ability=>ability.topic===topic);for(const node of nodes.slice(1)){const first=nodes[0];if(authored.some(edge=>(edge.from===first.id&&edge.to===node.id)||(edge.from===node.id&&edge.to===first.id)))continue;shared.push({id:'topic:'+first.id+'>'+node.id,from:first.id,to:node.id,kind:'conceptual',reason:`두 능력은 교육과정의 ‘${info.title}’ 주제를 공유합니다. 학습 순서나 필수 선수 관계를 뜻하지 않습니다.`,basis:'shared-topic'});}}
export const ABILITY_RELATIONS:AbilityRelation[]=[...new Map([...authored,...shared].map(edge=>[edge.id,{...edge,...(references[edge.from+'>'+edge.to]?{reference:references[edge.from+'>'+edge.to]}:{})}])).values()];
export const SUBJECT_GOALS:Record<string,{id:string;label:string}[]>={
 basic:[{id:'a.basic.eq.solve.01',label:'인수분해로 이차방정식 풀기'},{id:'a.basic.eq.disc.01',label:'근의 공식으로 이차방정식 풀기'},{id:'a.basic.func.comp.06',label:'역함수 구하기'}],
 func:[{id:'a.log.eq.02',label:'로그방정식 풀기'},{id:'a.trig.comp.02',label:'삼각함수의 최댓값·최솟값'},{id:'a.quad.app.05',label:'구간에서 이차함수 최적값'}],
 alggeo:[{id:'a.complex.to_rect.04',label:'복소수의 거듭제곱근'},{id:'a.circle.08',label:'원 밖의 점에서 접선 구하기'},{id:'a.seq.sigma.04',label:'부분분수로 수열의 합 구하기'}],
 diff:[{id:'a.der.extrema.02',label:'미분으로 최적화 문제 풀기'},{id:'a.der.rules.05',label:'합성함수 미분하기'},{id:'a.der.tangent.01',label:'곡선의 접선 구하기'}],
 integ:[{id:'a.int.calc.sub.02',label:'치환적분으로 정적분 계산'},{id:'a.int.area.02',label:'두 곡선 사이의 넓이'},{id:'a.multi-08.s1.02',label:'멱급수의 수렴 구간'}],
 linalg:[{id:'a.linalg-07.s2.03',label:'행렬 대각화하기'},{id:'a.linalg-09.s2.02',label:'최소제곱해 구하기'},{id:'a.linalg-03.s2.02',label:'가우스 소거법으로 연립방정식 풀기'}],
 multi:[{id:'a.multi-02.s2.02',label:'방향도함수 구하기'},{id:'a.multi-05.s5.03',label:'변수변환으로 이중적분'},{id:'a.engmath-02.s3.03',label:'스토크스 정리 적용하기'}],
 engmath:[{id:'a.engmath-09.s4.03',label:'라플라스 변환으로 초기값 문제 풀기'},{id:'a.engmath-07.s1.03',label:'고윳값으로 연립미분방정식 풀기'},{id:'a.engmath-03.s2.02',label:'변수분리형 미분방정식 풀기'}],
};
/** AND prerequisites, visited in dependency order. Conceptual links never unlock a skill. */
export function planAbilityPath(goal:string,known:ReadonlySet<string>=new Set(),relations:readonly AbilityRelation[]=ABILITY_RELATIONS){
 const incoming=new Map<string,AbilityRelation[]>();for(const edge of relations)if(edge.kind==='prerequisite')incoming.set(edge.to,[...(incoming.get(edge.to)??[]),edge]);
 const order:string[]=[],visited=new Set<string>(),active=new Set<string>();
 function visit(id:string){if(known.has(id)||visited.has(id))return;if(active.has(id))throw new Error('Prerequisite cycle: '+id);active.add(id);for(const edge of incoming.get(id)??[])visit(edge.from);active.delete(id);visited.add(id);order.push(id);}
 visit(goal);const needed=new Set(order);
 const edges=relations.filter(edge=>edge.kind==='prerequisite'&&needed.has(edge.to)&&(needed.has(edge.from)||known.has(edge.from)));
 const ready=order.filter(id=>(incoming.get(id)??[]).every(edge=>known.has(edge.from)));
 return {order,edges,ready};
}
export function validateAbilityRelations(relations:readonly AbilityRelation[]=ABILITY_RELATIONS,ids:ReadonlySet<string>=new Set(ABILITY_CATALOG.map(a=>a.id))){
 const errors:string[]=[],seen=new Set<string>(),active=new Set<string>(),visited=new Set<string>();const outgoing=new Map<string,string[]>();
 for(const edge of relations){const key=edge.kind+':'+(edge.kind==='conceptual'?[edge.from,edge.to].sort().join('>'):edge.from+'>'+edge.to);if(!ids.has(edge.from)||!ids.has(edge.to))errors.push('Missing endpoint: '+edge.id);if(edge.from===edge.to)errors.push('Self edge: '+edge.id);if(seen.has(key))errors.push('Duplicate: '+key);seen.add(key);if(!edge.reason.trim())errors.push('Missing reason: '+edge.id);if(edge.kind==='prerequisite')outgoing.set(edge.from,[...(outgoing.get(edge.from)??[]),edge.to]);}
 function visit(id:string){if(active.has(id)){errors.push('Cycle: '+id);return;}if(visited.has(id))return;active.add(id);for(const target of outgoing.get(id)??[])visit(target);active.delete(id);visited.add(id);}
 for(const id of ids)visit(id);return errors;
}
