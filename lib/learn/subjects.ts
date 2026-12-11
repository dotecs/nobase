import curriculum from '@/content/curricula/master.json';
import { professorCover } from './professors/assets';
import type { CSSProperties } from 'react';

type Point = readonly [number, number];
// Landscape-first 3 / 2 / 3 layout retains v1 slanted seams without portrait crops.
// Shared edges retain their slopes; the small inset leaves a dark seam.
const panels = [
 {id:'basic', professor:'maren', title:'수학 기초', points:[[0,0],[617,0],[570,316],[0,290]], label:[30,26], position:'50% 50%'},
 {id:'func', professor:'rio', title:'기본함수', points:[[617,0],[1110,0],[1080,300],[570,316]], label:[640,26], position:'50% 50%'},
 {id:'alggeo', professor:'ordin', title:'대수와 기하', points:[[1110,0],[1672,0],[1672,325],[1080,300]], label:[1132,26], position:'56% 50%'},
 {id:'diff', professor:'serin', title:'미분법', points:[[0,290],[570,316],[850,307.22],[790,638],[570,650],[0,620]], label:[30,346], position:'50% 58%'},
 {id:'integ', professor:'isol', title:'적분법', points:[[850,307.22],[1080,300],[1672,325],[1672,645],[1120,620],[790,638]], label:[880,352], position:'50% 64%'},
 {id:'linalg', professor:'teo', title:'선형대수학', points:[[0,620],[570,650],[540,941],[0,941]], label:[30,680], position:'56% 50%'},
 {id:'multi', professor:'nadia', title:'다변수미적분', points:[[570,650],[1120,620],[1140,941],[540,941]], label:[603,680], position:'50% 50%'},
 {id:'engmath', professor:'kael', title:'공학수학', points:[[1120,620],[1672,645],[1672,941],[1140,941]], label:[1170,679], position:'60% 50%'},
] as const;

function geometry(points: readonly Point[], label: Point, width:number, height:number, prefix:string): CSSProperties {
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top;
 const cx=xs.reduce((a,b)=>a+b)/xs.length,cy=ys.reduce((a,b)=>a+b)/ys.length;
 const vertices=points.map(([x,y])=>{const dx=cx-x,dy=cy-y,d=Math.hypot(dx,dy);return ((x+dx/d*2-left)/w*100)+'% '+((y+dy/d*2-top)/h*100)+'%';});
 return {[prefix+'x']:left/width*100+'%',[prefix+'y']:top/height*100+'%',[prefix+'w']:w/width*100+'%',[prefix+'h']:h/height*100+'%',[prefix+'clip']:'polygon('+vertices.join(',')+')',[prefix+'tx']:(label[0]-left)/w*100+'%',[prefix+'ty']:(label[1]-top)/h*100+'%'} as CSSProperties;
}

export const SUBJECT_PANELS=panels.map(panel=>({
 ...panel,cover:professorCover(panel.professor)!,subject:curriculum.subjects.find(s=>s.id===panel.id)!,
 style:{...geometry(panel.points,panel.label,1672,941,'--'),'--position':panel.position} as CSSProperties,
}));
export const subjectPanel=(id:string)=>SUBJECT_PANELS.find(panel=>panel.id===id);
