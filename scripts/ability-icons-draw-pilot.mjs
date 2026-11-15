// 새로 설계한 32×32 픽셀 원화. 외부 이미지 입력·글꼴·보간은 사용하지 않는다.
import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
export const C = {
 ink:'#1b1b22', white:'#ffffff', bg:'#29483b',
 gold:'#f0a34d', goldLight:'#ffe6a1', goldDark:'#a85a32',
 blue:'#579dcc', blueLight:'#bce8ff', blueDark:'#305a8d',
 mint:'#84b08b', mintLight:'#d1edc7', mintDark:'#4c755c',
 steel:'#91aaa1', steelLight:'#dce7df', steelDark:'#536b60',
 yellow:'#ffd23f', yellowLight:'#fff0a6', yellowDark:'#b9852b', red:'#dd675b', redLight:'#ffb18b'
};
const rgb = Object.fromEntries(Object.entries(C).map(([k,h])=>[k,[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).concat(255)]));
class PixelArt {
 constructor(){this.data=Buffer.alloc(32*32*4);}
 pixel(x,y,color){x=Math.round(x);y=Math.round(y);const rgba=rgb[color]||color;if(!Array.isArray(rgba))throw Error('팔레트에 없는 색: '+color);if(x>=0&&y>=0&&x<32&&y<32)this.data.set(rgba,(y*32+x)*4);}
 rect(x,y,w,h,color){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)this.pixel(i,j,color);}
 line(x1,y1,x2,y2,color='ink',width=1){
  const dx=Math.abs(x2-x1),dy=-Math.abs(y2-y1),sx=x1<x2?1:-1,sy=y1<y2?1:-1;let e=dx+dy;
  for(;;){this.rect(x1-Math.floor(width/2),y1-Math.floor(width/2),width,width,color);if(x1===x2&&y1===y2)break;const e2=2*e;if(e2>=dy){e+=dy;x1+=sx;}if(e2<=dx){e+=dx;y1+=sy;}}
 }
 path(points,color='ink',width=1){for(let i=1;i<points.length;i++)this.line(...points[i-1],...points[i],color,width);}
 disk(cx,cy,r,base='gold'){
  for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){
   const d=(x-cx)**2+(y-cy)**2;if(d>r*r)continue;
   let shade=d>(r-1)**2?'ink':x+y<cx+cy-r/2?base+'Light':x+y>cx+cy+r/2?base+'Dark':base;
   this.pixel(x,y,shade);
  }
 }
 block(x,y,w,h,base='gold'){
  this.rect(x,y,w,h,'ink');this.rect(x+1,y+1,w-2,h-2,base);this.line(x+1,y+1,x+w-2,y+1,base+'Light');
  this.line(x+1,y+1,x+1,y+h-2,base+'Light');this.line(x+2,y+h-2,x+w-2,y+h-2,base+'Dark');this.line(x+w-2,y+2,x+w-2,y+h-2,base+'Dark');
 }
 empty(x,y,w,h){this.rect(x,y,w,h,'ink');this.rect(x+1,y+1,w-2,h-2,'white');this.rect(x+2,y+2,w-4,h-4,'bg');}
 arrow(points){this.path(points,'ink',3);this.path(points,'yellow');const [a,b]=points.slice(-2);const dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);
  const head=[[b[0]-dx*2+dy*2,b[1]-dy*2-dx*2],b,[b[0]-dx*2-dy*2,b[1]-dy*2+dx*2]];this.path(head,'ink',3);this.path(head,'yellow');}
 symbol(kind,x,y,color='white',size=2){
  if(kind==='+'||kind==='-'){this.line(x-size,y,x+size,y,'ink',3);this.line(x-size,y,x+size,y,color);if(kind==='+'){this.line(x,y-size,x,y+size,'ink',3);this.line(x,y-size,x,y+size,color);}}
  if(kind==='x'){this.line(x-size,y-size,x+size,y+size,'ink',3);this.line(x-size,y+size,x+size,y-size,'ink',3);this.line(x-size,y-size,x+size,y+size,color);this.line(x-size,y+size,x+size,y-size,color);}
 }
 sparkle(x,y){this.pixel(x,y,'white');this.pixel(x-1,y,'white');this.pixel(x,y-1,'white');}
 paren(x,y,h,side){const s=side==='left'?1:-1;this.path([[x+s*2,y],[x,y+2],[x,y+h-3],[x+s*2,y+h-1]],'ink',3);this.path([[x+s*2,y],[x,y+2],[x,y+h-3],[x+s*2,y+h-1]],'steelLight');}
 ruler(y=23){this.block(4,y-1,24,4,'steel');for(const x of [6,11,16,21,26])this.line(x,y-3,x,y,'ink');this.line(5,y,26,y,'steelLight');}
 flag(x,y,base='gold'){this.line(x,y,x,y+12,'ink',3);this.line(x,y,x,y+12,'steelLight');this.block(x+1,y,7,6,base);}
 fraction(x,y,w=8,h=6,base='gold'){this.block(x+1,y,w-2,h,base);this.line(x,y+h+2,x+w-1,y+h+2,'ink',3);this.line(x,y+h+2,x+w-1,y+h+2,'white');this.block(x+1,y+h+5,w-2,h,base);}
 pie(cx,cy,r,n=8,filled=3){
  for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){
   const dx=x-cx,dy=y-cy,d=dx*dx+dy*dy;if(d>r*r)continue;
   let angle=(Math.atan2(dy,dx)+Math.PI/2+2*Math.PI)%(2*Math.PI),sector=Math.floor(angle/(2*Math.PI/n));
   const base=sector<filled?'gold':'mint';this.pixel(x,y,d>(r-1)**2?'ink':x+y<cx+cy-r/2?base+'Light':x+y>cx+cy+r/2?base+'Dark':base);
  }
  for(let i=0;i<n;i++){const theta=i*2*Math.PI/n-Math.PI/2;this.line(cx,cy,cx+Math.round((r-1)*Math.cos(theta)),cy+Math.round((r-1)*Math.sin(theta)),'ink');}
 }
}
export function frameArt(){
 const p=new PixelArt();
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){
  const dx=Math.min(x,31-x),dy=Math.min(y,31-y);
  if(dx+dy<2)continue;
  p.pixel(x,y,dx===0||dy===0||(dx===1&&dy===1)?'ink':dx===1||dy===1?'white':'bg');
 }
 return p;
}
const drawings = {
 'a.basic.number.01':p=>{
  for(const [r,b]of [[13,'mint'],[10,'steel'],[7,'blue'],[4,'gold']])p.disk(16,16,r,b);
  p.sparkle(25,5);
 },
 'a.basic.number.02':p=>{
  p.block(4,5,24,22,'mint');p.rect(6,7,20,18,'bg');p.line(15,6,15,25,'steelLight');
  p.block(7,8,6,4,'gold');p.block(7,14,6,4,'gold');p.block(7,20,6,4,'gold');
  const spiral=[[18,25],[25,22],[26,13],[23,8],[19,9],[17,14],[18,19],[22,20],[24,17],[23,13],[20,13],[20,16],[22,16]];
  p.path(spiral,'ink',3);p.path(spiral,'blueLight');p.sparkle(26,5);
 },
 'a.basic.number.03':p=>{p.ruler(23);p.flag(19,7);p.arrow([[6,12],[13,12],[16,16]]);p.sparkle(26,5);},
 'a.basic.number.04':p=>{
  p.disk(7,17,4);p.disk(23,17,6);p.path([[17,10],[12,16],[17,22]],'ink',3);p.path([[17,10],[12,16],[17,22]],'white');p.sparkle(26,7);
 },
 'a.basic.number.05':p=>{
  p.disk(9,17,7,'blue');p.disk(22,17,7);p.path([[15,8],[14,14],[18,14],[15,18],[17,23]],'ink',3);p.path([[15,8],[14,14],[18,14],[15,18],[17,23]],'white');
  p.symbol('+',7,6);p.symbol('-',24,6,'blueLight');
 },
 'a.basic.number.06':p=>{
  p.disk(8,24,5,'blue');p.disk(16,16,5);p.disk(24,8,5,'blue');p.arrow([[5,16],[5,8],[12,8]]);p.sparkle(25,24);
 },
 'a.basic.number.07':p=>{
  p.block(7,5,19,19,'gold');p.line(4,25,28,25,'ink',3);p.line(4,25,28,25,'steelLight');p.sparkle(23,8);p.rect(5,27,23,2,'bg');
 },
 'a.basic.expr.01':p=>{
  p.empty(4,7,17,21);p.line(8,23,16,23,'steel');
  p.path([[18,22],[21,17],[23,10],[27,5]],'ink',5);p.path([[20,17],[23,10],[26,6]],'mint',3);p.path([[21,14],[24,8],[26,6]],'mintLight');p.path([[18,22],[21,17]],'goldLight');p.line(23,10,27,9,'mintDark');
 },
 'a.basic.expr.02':p=>{
  p.block(5,10,11,16,'mint');p.block(16,10,11,16,'mint');
  p.symbol('x',16,6,'steel',3);for(const [x,y]of [[13,3],[15,5],[17,7],[19,9],[19,3],[17,5],[15,7],[13,9]])p.pixel(x,y,'white');p.sparkle(25,5);
 },
 'a.basic.expr.03':p=>{
  p.block(3,10,8,16,'gold');p.block(12,7,8,16,'mint');p.block(21,10,8,16,'blue');
  p.symbol('+',11,10);p.symbol('-',21,23);p.sparkle(25,6);
 },
 'a.basic.expr.04':p=>{
  p.empty(12,13,11,14);p.disk(7,22,4);p.disk(25,9,3);p.line(10,17,5,6,'ink',5);p.line(10,17,5,6,'steel',3);
  p.disk(17,12,9,'steel');p.disk(17,12,6,'mint');p.empty(13,8,9,9);p.sparkle(13,6);
 },
 'a.basic.expr.05':p=>{
  p.empty(6,16,20,13);p.disk(15,7,5);p.arrow([[15,12],[15,23]]);p.sparkle(25,8);
 },
 'a.basic.expr.06':p=>{
  p.path([[12,9],[12,21],[19,21],[19,9]],'ink',7);p.path([[12,9],[12,21],[19,21],[19,9]],'red',5);p.path([[11,9],[11,20],[18,20]],'redLight');
  p.rect(10,7,5,5,'steelLight');p.rect(17,7,5,5,'steelLight');p.disk(6,20,3);p.disk(6,12,3);
  p.path([[25,12],[28,17],[22,17],[25,12]],'ink',2);p.line(24,15,26,15,'blueLight');p.path([[25,21],[28,26],[22,26],[25,21]],'ink',2);p.line(24,24,26,24,'blueLight');
 },
 'a.basic.expr.07':p=>{p.disk(7,16,4);p.paren(15,5,23,'left');p.block(21,6,7,8,'mint');p.block(21,20,7,8,'mint');p.arrow([[10,14],[17,9],[20,9]]);p.arrow([[10,18],[17,24],[20,24]]);p.symbol('+',24,16);},
 'a.basic.expr.08':p=>{
  p.symbol('-',6,16,'blueLight',2);p.paren(12,8,18,'left');p.paren(27,8,18,'right');p.symbol('+',17,11);p.symbol('-',22,22);p.arrow([[19,7],[24,7],[25,15]]);p.arrow([[20,27],[15,27],[14,20]]);
 },
 'a.basic.expr.09':p=>{
  p.block(20,5,8,9,'mint');p.block(20,20,8,9,'blue');p.block(20,6,4,7,'gold');p.block(20,21,4,7,'gold');p.paren(16,4,25,'left');p.block(4,12,7,9,'gold');
  p.arrow([[19,9],[13,9],[9,12]]);p.arrow([[19,24],[13,24],[9,21]]);
 },
 'a.basic.fraction.01':p=>{p.pie(16,16,12);p.sparkle(5,5);},
 'a.basic.fraction.02':p=>{
  p.fraction(6,5,20,7,'mint');p.block(11,5,8,7,'gold');p.block(11,17,8,7,'gold');p.line(6,27,25,4,'ink',3);p.line(6,27,25,4,'white');p.sparkle(25,26);
 },
 'a.basic.fraction.03':p=>{
  p.pie(8,9,6,2,1);p.pie(24,9,6,4,1);p.pie(16,23,6,8,6);p.arrow([[7,16],[9,20]]);p.arrow([[25,16],[23,20]]);p.symbol('+',16,5);
 },
 'a.basic.fraction.04':p=>{
  p.fraction(4,7,9,6);p.fraction(21,7,8,6,'blue');p.symbol('x',16,18);p.arrow([[20,4],[27,4],[27,7]]);p.sparkle(6,5);
 },
 'a.basic.fraction.05':p=>{
  p.block(13,5,7,3,'gold');p.line(10,10,23,10,'ink',3);p.line(10,10,23,10,'white');p.block(13,12,7,3,'mint');
  p.line(7,17,26,17,'ink',3);p.line(7,17,26,17,'white');
  p.block(13,20,7,3,'mint');p.line(10,24,23,24,'ink',3);p.line(10,24,23,24,'white');p.rect(13,27,7,2,'gold');
  p.arrow([[5,6],[5,12]]);p.arrow([[27,28],[27,22]]);
 },
 'a.basic.fraction.06':p=>{
  p.fraction(13,5,14,8);p.symbol('-',6,17,'blueLight');p.symbol('-',18,8,'blueLight');p.symbol('-',18,25,'blueLight');
  for(const [x,y]of [[7,12],[9,9],[11,8],[7,22],[9,25],[11,26]])p.pixel(x,y,'yellow');
 },
 'a.basic.fraction.07':p=>{
  p.fraction(4,6,10,7);p.disk(18,23,1,'gold');p.block(21,19,3,7,'gold');p.block(26,19,3,7,'gold');p.arrow([[17,9],[27,9]]);p.arrow([[27,13],[17,13]]);
 },
 'a.basic.fraction.08':p=>{
  p.block(11,4,13,6,'gold');p.line(7,13,27,13,'ink',3);p.line(7,13,27,13,'white');
  p.disk(18,22,7,'steel');p.rect(15,19,7,7,'ink');
  for(let y=16;y<=28;y++)for(let x=12;x<=24;x++){const d=(x-18)**2+(y-22)**2;if(d>=23&&d<=43)p.pixel(x,y,'red');}p.line(13,27,23,17,'red',2);p.sparkle(7,7);
 },
 'a.basic.abs.01':p=>{
  p.ruler(24);p.line(8,6,8,23,'ink',3);p.line(8,6,8,23,'steelLight');p.block(8,10,18,6,'yellow');p.disk(25,13,4);p.arrow([[10,19],[23,19]]);
 },
 'a.basic.abs.02':p=>{
  p.line(13,5,13,27,'ink',3);p.line(13,5,13,27,'white');p.line(20,5,20,27,'ink',3);p.line(20,5,20,27,'white');p.disk(7,17,5,'blue');p.disk(25,17,4);p.arrow([[14,16],[19,16]]);p.sparkle(25,6);
 },
 'a.basic.abs.03':p=>{
  p.path([[16,7],[16,16],[8,25]],'ink',5);p.path([[16,15],[24,25]],'ink',5);p.path([[16,7],[16,16],[8,25]],'blue',3);p.path([[16,15],[24,25]],'gold',3);
  p.line(7,5,7,16,'white');p.line(25,5,25,16,'white');p.arrow([[11,10],[5,10]]);p.arrow([[21,10],[27,10]]);
 },
 'a.basic.abs.04':p=>{
  p.ruler(25);p.flag(7,9,'blue');p.line(25,9,25,21,'ink',3);p.line(25,9,25,21,'steelLight');p.block(18,9,7,6,'gold');p.line(16,15,16,25,'ink',3);p.line(16,15,16,25,'white');p.arrow([[15,6],[7,6]]);p.arrow([[17,6],[25,6]]);
 },
 'a.basic.abs.05':p=>{
  p.ruler(24);p.block(7,9,19,11,'mint');p.rect(9,11,15,6,'goldLight');p.line(7,6,7,24,'ink',3);p.line(7,6,7,24,'white');p.line(25,6,25,24,'ink',3);p.line(25,6,25,24,'white');p.sparkle(17,13);
 },
 'a.basic.abs.06':p=>{
  p.block(3,6,26,22,'steel');p.rect(4,7,7,19,'blueDark');p.rect(12,7,8,19,'mint');p.rect(21,7,7,19,'goldDark');
  p.line(4,22,27,22,'ink',3);p.line(4,22,27,22,'steelLight');for(const x of [6,10,16,22,26])p.line(x,21,x,24,'steelLight');p.line(11,5,11,28,'white');p.line(21,5,21,28,'white');p.sparkle(26,8);
 }
};
export async function drawPilot(ids=Object.keys(drawings)){
 const folder=resolve('design/ability-icons');await mkdir(folder,{recursive:true});
 const frame=frameArt();await sharp(frame.data,{raw:{width:32,height:32,channels:4}}).png().toFile(resolve(folder,'_frame.png'));
 for(const id of ids){if(!drawings[id])throw Error('그림 설계 없음: '+id);const p=frameArt();drawings[id](p);
  // 공통 틀은 최상위 스텐실로 씌워 사물과 배지가 프레임을 바꾸지 않도록 한다.
  for(let y=0;y<32;y++)for(let x=0;x<32;x++)if(x<2||y<2||x>=30||y>=30){const i=(y*32+x)*4;p.data.set(frame.data.subarray(i,i+4),i);}
  await sharp(p.data,{raw:{width:32,height:32,channels:4}}).png().toFile(resolve(folder,id+'.png'));
 }
 console.log('직접 그린 원본 '+ids.length+'장');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))drawPilot(process.argv.slice(2).length?process.argv.slice(2):undefined).catch(e=>{console.error(e);process.exitCode=1;});
