import sharp from 'sharp';
import {readFile, mkdir} from 'node:fs/promises';
const {abilities} = JSON.parse(await readFile('content/curricula/abilities.json','utf8'));
const groups = [['basic.number','수 체계'],['basic.expr','문자와 식'],['basic.fraction','분수'],['basic.abs','절댓값']];
const escape = text => text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const layers = [];
let svg = '<svg width="1600" height="870" xmlns="http://www.w3.org/2000/svg"><rect width="1600" height="870" fill="#f4f3ec"/>';
svg += '<g font-family="Malgun Gothic, sans-serif"><text x="32" y="43" font-size="26" font-weight="bold" fill="#29483b">성취 능력 도감 · 수와 식</text>';
svg += '<text x="32" y="70" font-size="13" fill="#536b60">32×32 원화 · 각 쌍의 왼쪽 64px / 오른쪽 72px · 보간 없는 확대 · 30개</text>';
for (const [row,[topic,title]] of groups.entries()) {
 const selected = abilities.filter(a=>a.topic===topic);
 const top = 117 + row * 185;
 svg += '<text x="32" y="'+(top-12)+'" font-size="18" font-weight="bold" fill="#29483b">'+title+'</text>';
 for(const [col,a] of selected.entries()) {
  const x=24+col*174;
  svg += '<rect x="'+x+'" y="'+top+'" width="166" height="146" rx="8" fill="#ffffff"/>';
  svg += '<text x="'+(x+83)+'" y="'+(top+112)+'" text-anchor="middle" font-size="12" font-weight="bold" fill="#1b1b22">'+escape(a.label||a.text)+'</text>';
  svg += '<text x="'+(x+83)+'" y="'+(top+132)+'" text-anchor="middle" font-size="10" fill="#536b60">'+a.id+'</text>';
  for(const [size,left]of [[64,x+10],[72,x+82]])layers.push({input:await sharp('design/ability-icons/'+a.id+'.png').resize(size,size,{kernel:'nearest'}).png().toBuffer(),left,top:top+16+(72-size)/2});
 }
}
svg += '</g></svg>';
await mkdir('docs/review',{recursive:true});
await sharp(Buffer.from(svg)).composite(layers).png().toFile('docs/review/ability-icons-pilot.png');
console.log('모음 그림: docs/review/ability-icons-pilot.png');
