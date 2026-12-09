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
 expect(html).toContain('>여성 · 30대 중반</span>');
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
it('shows the Suno intro and study bgm text for the chosen professor',()=>{
 const html=renderToStaticMarkup(<ProfessorsAdmin professors={rows.map(rowToPersona)} subjects={{basic:'기초 수학',diff:'미분법'}} status={status} unassigned={[]} initial="serin"/>);
 expect(html).toContain('강의 인트로 화면 음악');expect(html).toContain('학습 배경음악 (강의 BGM)');
 expect(html).toContain('Title: &quot;Serin&#x27;s Intro&quot;');expect(html).toContain('Title: &quot;Serin&#x27;s Study BGM&quot;');
 expect(html).toContain('A crisp solo violin melody');expect(html).toContain('for students studying differentiation');
 expect(html).not.toContain('marimba');
});
it('splits the detail into tabs over the lecture background, showing one panel at a time',()=>{
 const html=renderToStaticMarkup(<ProfessorsAdmin professors={rows.map(rowToPersona)} subjects={{basic:'기초 수학',diff:'미분법'}} status={status} unassigned={[]} initial="serin"/>);
 expect(html).toContain('role="tablist"');
 expect(html.match(/role="tab"/g)).toHaveLength(6);expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
 expect(html.match(/role="tabpanel"/g)).toHaveLength(6);expect(html.match(/role="tabpanel"[^>]*hidden=""/g)).toHaveLength(5);
 expect(html).toContain('/learn/professors/serin/bg-landscape-light-v1.webp');expect(html).toContain('/learn/professors/serin/bg-landscape-dark-v1.webp');
});
it('passes each professor colour down as CSS variables and shows the codes',()=>{
 const html=renderToStaticMarkup(<ProfessorsAdmin professors={rows.map(rowToPersona)} subjects={{basic:'기초 수학',diff:'미분법'}} status={status} unassigned={[]} initial="serin"/>);
 expect(html).toContain('--c-light:#b0703a');expect(html).toContain('--c-light:#7c3aed;--c-dark:#b794f6');
 expect(html).toContain('<code>#7c3aed</code>');expect(html).toContain('<code>#b794f6</code>');
});
it('plays the intro music that the registry holds',()=>{
 const withMusic={...status,maren:{...status.maren,music:true,musicMain:'/learn/professors/maren/intro-v1.mp3'}};
 const html=renderToStaticMarkup(<ProfessorsAdmin professors={rows.map(rowToPersona)} subjects={{basic:'기초 수학',diff:'미분법'}} status={withMusic} unassigned={[]} initial="maren"/>);
 expect(html).toContain('<audio controls="" preload="none" src="/learn/professors/maren/intro-v1.mp3">');
 const none=renderToStaticMarkup(<ProfessorsAdmin professors={rows.map(rowToPersona)} subjects={{basic:'기초 수학',diff:'미분법'}} status={status} unassigned={[]} initial="serin"/>);
 expect(none).not.toContain('<audio');expect(none).toContain('등록부에 넣은 곡이 아직 없습니다.');
});
it('plays the lecture intro voice for a professor who has one',()=>{
 const render=(initial:string)=>renderToStaticMarkup(<ProfessorsAdmin professors={rows.map(rowToPersona)} subjects={{basic:'기초 수학',diff:'미분법'}} status={status} unassigned={[]} initial={initial}/>);
 expect(render('maren')).toContain('src="/learn/professors/maren/intro-voice-v1.mp3"');
 expect(render('serin')).not.toContain('intro-voice-v1.mp3');
});
