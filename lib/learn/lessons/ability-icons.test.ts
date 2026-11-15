import {expect,it,vi} from 'vitest';
const fs=vi.hoisted(()=>({readFile:vi.fn(),readdir:vi.fn(),writeFile:vi.fn<(path:string,data:string)=>Promise<void>>().mockResolvedValue(undefined)}));
vi.mock('node:fs/promises',()=>fs);
import {generateIcons} from '../../../scripts/ability-icons.mjs';
it('실제 파일 없이 manifest 갱신·잘못된 이름 경고·종료 코드 1을 검증한다',async()=>{
 fs.readFile.mockResolvedValue(JSON.stringify({abilities:[{id:'a.test.01'},{id:'a.test.02'}]}));
 fs.readdir.mockResolvedValue(['a.test.02.webp','bad.webp','a.test.01.webp'].map(name=>({name,isFile:()=>true})));
 const warning=vi.spyOn(console,'warn').mockImplementation(()=>{}),log=vi.spyOn(console,'log').mockImplementation(()=>{});
 try{expect(await generateIcons(process.cwd())).toBe(1);expect(warning).toHaveBeenCalledWith('알 수 없는 능력 아이콘: bad.webp');expect(JSON.parse(fs.writeFile.mock.calls[0][1]).icons).toEqual(['a.test.01','a.test.02']);}finally{warning.mockRestore();log.mockRestore();}
});
