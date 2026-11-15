import {readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
export function iconManifest(files, abilities) {
 const known=new Set(abilities.map(a=>a.id));
 const webp=files.filter(name=>name.toLowerCase().endsWith('.webp'));
 const invalid=webp.filter(name=>!name.endsWith('.webp')||!known.has(name.slice(0,-5)));
 const present=new Set(webp.filter(name=>!invalid.includes(name)).map(name=>name.slice(0,-5)));
 return {icons:abilities.filter(a=>present.has(a.id)).map(a=>a.id),invalid};
}
export async function generateIcons(root=process.cwd()) {
 const {abilities}=JSON.parse(await readFile(resolve(root,'content/curricula/abilities.json'),'utf8'));
 let entries=[];
 try {entries=await readdir(resolve(root,'public/learn/abilities'),{withFileTypes:true});} catch(error) {if(error.code!=='ENOENT')throw error;}
 const result=iconManifest(entries.filter(e=>e.isFile()).map(e=>e.name),abilities);
 await writeFile(resolve(root,'content/curricula/ability-icons.json'),JSON.stringify({note:'npm run abilities:icons로 실제 webp 파일 목록을 갱신합니다.',icons:result.icons},null,2)+'\n');
 for(const name of result.invalid)console.warn('알 수 없는 능력 아이콘: '+name);
 console.log('아이콘 '+result.icons.length+'개');
 return result.invalid.length?1:0;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))generateIcons().then(code=>{process.exitCode=code;}).catch(error=>{console.error(error.message);process.exitCode=1;});
