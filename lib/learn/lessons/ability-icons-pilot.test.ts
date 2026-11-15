import {readFile, readdir, stat} from 'node:fs/promises';
import sharp from 'sharp';
import {expect, it} from 'vitest';
import {validateIcon} from '../../../scripts/ability-icons-validate.mjs';

it('시범 30장의 실제 WebP가 원본 RGBA의 무손실 16배 격자이며 목록과 일치한다', async () => {
 const {abilities} = JSON.parse(await readFile('content/curricula/abilities.json','utf8'));
 const {icons} = JSON.parse(await readFile('content/curricula/ability-icons.json','utf8'));
 const groups = {number:7, expr:9, fraction:8, abs:6};
 const ids = Object.entries(groups).flatMap(([group,count])=>Array.from({length:count},(_,i)=>'a.basic.'+group+'.'+String(i+1).padStart(2,'0')));
 const files = (await readdir('public/learn/abilities')).filter(f=>f.endsWith('.webp'));
 expect(files.sort()).toEqual(ids.map(id=>id+'.webp').sort());
 expect([...icons].sort()).toEqual([...ids].sort());
 const frame = await sharp('design/ability-icons/_frame.png').ensureAlpha().raw().toBuffer();
 const hashes = new Set<string>();let total = 0;
 for(const id of ids){
  const src = await sharp('design/ability-icons/'+id+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  expect(validateIcon({id,width:src.info.width,height:src.info.height,pixels:src.data,frame,knownIds:abilities.map((a:{id:string})=>a.id)})).toEqual([]);
  hashes.add(src.data.toString('base64'));
  const path='public/learn/abilities/'+id+'.webp';
  const final=await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  expect([final.info.width,final.info.height]).toEqual([512,512]);
  // 16×16 각 셀의 모든 RGBA가 원본 한 픽셀과 동일해야 한다.
  let mismatch=false;
  for(let y=0;y<512&&!mismatch;y++)for(let x=0;x<512&&!mismatch;x++){
   const a=(y*512+x)*4,b=(Math.floor(y/16)*32+Math.floor(x/16))*4;
   for(let c=0;c<4;c++)if(final.data[a+c]!==src.data[b+c])mismatch=true;
  }
  expect(mismatch,id).toBe(false);
  for(const [x,y]of [[0,0],[31,0],[0,31],[31,31]])expect(src.data[(y*32+x)*4+3]).toBe(0);
  total+=(await stat(path)).size;
 }
 expect(hashes.size).toBe(30);
 expect(total).toBeLessThanOrEqual(1.5*1024*1024);
});
