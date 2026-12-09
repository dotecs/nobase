import {expect,it,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
vi.mock('@/app/(admin)/admin/learn/professors/actions',()=>({savePersona:vi.fn(),saveVoice:vi.fn()}));
import {ProfessorsAdmin} from '@/app/(admin)/admin/learn/professors/ProfessorsAdmin';
import {rowToPersona} from './personas';
import {professorRowsFixture} from './fixture';

const rows=professorRowsFixture(),status=Object.fromEntries(rows.map(r=>[r.id,{voice:null,background:false,music:false,lessons:3,updatedAt:r.updated_at,cardVersion:r.card_version,portrait:{src:`/learn/professors/${r.id}/portrait-v1.webp`,width:640,height:800}}]));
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
it('shows each professor portrait as a row avatar and in the detail header',()=>{
 const html=renderToStaticMarkup(<ProfessorsAdmin professors={rows.map(rowToPersona)} subjects={{basic:'기초 수학',diff:'미분법'}} status={status} unassigned={[]} initial="serin"/>);
 for(const r of rows)expect(html).toContain(encodeURIComponent(`/learn/professors/${r.id}/portrait-v1.webp`));
 expect(html).toContain('alt="세린 아르크 교수 초상화"');
 expect(html).not.toContain('alt="마렌 토브 교수 초상화"');
});
it('shows the voice design text and the saved voice id',()=>{
 const withVoice={...status,serin:{...status.serin,voice:{id:'abcDEF123456',stability:.4,similarity_boost:.7,style:.1,speed:.95}}};
 const html=renderToStaticMarkup(<ProfessorsAdmin professors={rows.map(rowToPersona)} subjects={{basic:'기초 수학',diff:'미분법'}} status={withVoice} unassigned={[]} initial="serin"/>);
 expect(html).toContain('A native Korean woman in her mid 30s');
 expect(html).toContain('미리 듣기 글');
 expect(html).toContain('value="abcDEF123456"');expect(html).toContain('value="0.95"');
 expect(html).toContain('미등록 교수라 저장만 되고');
 expect(html).toContain('>비우기<');
});
it('shows the Suno intro and lesson bgm text for the chosen professor',()=>{
 const html=renderToStaticMarkup(<ProfessorsAdmin professors={rows.map(rowToPersona)} subjects={{basic:'기초 수학',diff:'미분법'}} status={status} unassigned={[]} initial="serin"/>);
 expect(html).toContain('인트로 음악 (Suno)');expect(html).toContain('강의 BGM (Suno)');
 expect(html).toContain('solo violin and clear piano');expect(html).toContain('distant muted violin long notes');
 expect(html).toContain('[Final Chord]');expect(html).toContain('[Fade Out]');
 expect(html).not.toContain('marimba');
});
