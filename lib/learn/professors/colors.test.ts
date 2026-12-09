import {expect,it} from 'vitest';
import {PROFESSOR_COLORS,professorColor} from './colors';
import {SHIPPED_PROFESSOR_IDS} from './assets';

const luminance=(hex:string)=>{const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;};
const contrast=(a:string,b:string)=>{const [x,y]=[luminance(a),luminance(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05);};
it('gives every shipped professor a distinct light and dark colour that reads on its background',()=>{
 expect(Object.keys(PROFESSOR_COLORS).sort()).toEqual([...SHIPPED_PROFESSOR_IDS].sort());
 const all=Object.values(PROFESSOR_COLORS);
 expect(new Set(all.map(c=>c.light)).size).toBe(all.length);expect(new Set(all.map(c=>c.dark)).size).toBe(all.length);
 for(const c of all){
  expect(c.light).toMatch(/^#[0-9a-f]{6}$/);expect(c.dark).toMatch(/^#[0-9a-f]{6}$/);
  expect(contrast(c.light,'#ffffff')).toBeGreaterThanOrEqual(3);
  expect(contrast(c.dark,'#111827')).toBeGreaterThanOrEqual(4.5);
 }
 expect(professorColor('nobody')).toBeUndefined();
});
