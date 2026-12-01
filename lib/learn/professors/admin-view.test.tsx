import {expect,it,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
vi.mock('@/app/(admin)/admin/learn/professors/actions',()=>({savePersona:vi.fn()}));
import {ProfessorsAdmin} from '@/app/(admin)/admin/learn/professors/ProfessorsAdmin';
import {rowToPersona} from './personas';
import {professorRowsFixture} from './fixture';

const rows=professorRowsFixture(),status=Object.fromEntries(rows.map(r=>[r.id,{voice:null,background:false,music:false,lessons:3,updatedAt:r.updated_at,cardVersion:r.card_version}]));
it('lists professors with registry state and shows the chosen one',()=>{
 const html=renderToStaticMarkup(<ProfessorsAdmin professors={rows.map(rowToPersona)} subjects={{basic:'기초 수학',diff:'미분법'}} status={status} unassigned={['확률과 통계']} initial="serin"/>);
 for(const r of rows)expect(html).toContain(r.name);
 expect(html).toContain('등록됨');expect(html).toContain('미등록');
 expect(html).toContain('여성 · 보이는 나이 30대 중반');
 expect(html).toContain('관측 렌즈');
 expect(html).toContain('교수가 없는 과목: 확률과 통계');
 expect(html).toContain('카드 v0.3.5');
 expect(html).toContain('>편집<');
});
