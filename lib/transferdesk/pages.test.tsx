import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import fs from 'node:fs';
import { loadContent, validateGuides, assertEditorialText, splitFrontmatter } from './content';
import { parseArticle, parseBlocks, safeLink } from './markdown';
import { contentVisible, href, freeHref } from './settings';
import { koreaToday, upcoming } from './schedule';
import { lines } from '@/content/transferdesk/lines';
import { RouteMap, Hub } from '@/components/transferdesk/Hub';
import { GuidePage } from '@/components/transferdesk/GuidePage';
import { GlossaryPage } from '@/components/transferdesk/GlossaryPage';
import { NoticesPage } from '@/components/transferdesk/NoticesPage';
import { ArticleBody, Inline } from '@/components/transferdesk/ArticleBody';
import { Header, Footer } from '@/components/transferdesk/Shared';

afterEach(() => vi.unstubAllEnvs());
const data = loadContent();
describe('transferdesk content validation', () => {
  it('loads seven supplied drafts, 36 terms and ten universities', () => {
    expect(data.guides).toHaveLength(7);
    expect(data.guides.every(g => g.status === 'draft')).toBe(true);
    expect(data.glossary.entries).toHaveLength(36);
    expect(data.glossary.entries.filter(t => t.unverified)).toHaveLength(4);
    expect(data.notices.universities).toHaveLength(10);
    expect(data.notices.universities.filter(u => u.state === '예정').map(u => u.name)).toEqual(['성균관대']);
  });
  it('maps five lines and 16 stations, including nine future stations', () => {
    expect(lines).toHaveLength(5);
    expect(lines.flatMap(l => l.stations)).toHaveLength(16);
    expect(lines.flatMap(l => l.stations).filter(s => !s.slug)).toHaveLength(9);
  });
  it('rejects empty answers and nonexistent related guides', () => {
    expect(() => validateGuides([{ ...data.guides[0], answer: '' }])).toThrow();
    expect(() => validateGuides(data.guides.map((g, i) => i ? g : { ...g, related: ['missing'] }))).toThrow('Unknown related');
  });
  it.each(['AI 강의', 'ai 강의', '최저가', '최초 서비스', '유일', '1기'])('rejects banned wording %s', text => {
    expect(() => assertEditorialText(text)).toThrow();
  });
  it('allows embedded ai and the supplied admissions terminology only', () => {
    expect(() => assertEditorialText('email 최초 합격 최초합')).not.toThrow();
  });
  it('supports CRLF source frontmatter', () => {
    expect(splitFrontmatter('---\r\ntitle: 제목\r\n---\r\n본문').body).toBe('본문');
  });
});
describe('draft boundary and server-rendered pages', () => {
  it('never exposes draft station links in production', () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(contentVisible('draft')).toBe(false);
    expect(contentVisible('published')).toBe(true);
    const html = renderToStaticMarkup(<Hub {...data}/>);
    expect(html).not.toContain('/guide/');
    expect(html).not.toContain('검토용');
    expect(html.match(/data-open="false"/g)).toHaveLength(16);
  });
  it('renders all five semantic lists and seven preview links without client code', () => {
    const html = renderToStaticMarkup(<RouteMap guides={data.guides} preview/>);
    expect(html.match(/<ol>/g)).toHaveLength(5);
    expect(html.match(/href="\/td\/guide\//g)).toHaveLength(7);
    expect(html.match(/data-transfer="true"/g)).toHaveLength(1);
  });
  it.each(data.guides.map(g => [g.slug, g] as const))('renders %s with prose, sources and no empty opinion', (_, guide) => {
    const html = renderToStaticMarkup(<GuidePage guide={guide} guides={data.guides}/>);
    expect(html).toContain(guide.answer);
    expect(html).toContain('출처와 확인 날짜');
    expect(html).not.toContain('data-kind="opinion"');
    expect(html).not.toContain('표 제목:');
    expect(html.match(/aria-label="무료 강의 안내"/g)).toHaveLength(1);
  });
  it('renders a future opinion only when present', () => {
    expect(renderToStaticMarkup(<ArticleBody body={'## 강사 의견\n\n제 의견입니다.'}/>)).toContain('data-kind="opinion"');
  });
  it('keeps all glossary anchors and four unverified badges', () => {
    const html = renderToStaticMarkup(<GlossaryPage {...data}/>);
    for (const term of data.glossary.entries) expect(html).toContain(`id="${term.id}"`);
    expect(html.match(/>확인 전</g)).toHaveLength(4);
  });
  it('renders ten university schedule rows and all supplied dates', () => {
    const html = renderToStaticMarkup(<NoticesPage notices={data.notices} today="2026-12-08"/>);
    expect(html.match(/scope="row"/g)).toHaveLength(10);
    for (const university of data.notices.universities) {
      expect(html).toContain(university.application.text);
      expect(html).toContain(university.exam.text);
      expect(html).toContain(university.announcement.text);
    }
  });
  it('hides empty contact and renders an HTML-only mobile menu', () => {
    const html = renderToStaticMarkup(<><Header/><Footer/><ArticleBody body={data.about.body}/></>);
    expect(html).toContain('<details');
    expect(html).not.toContain('mailto:');
    expect(html).not.toContain('알려 주실 곳');
    expect(html).not.toContain('무료 강의 안내');
  });
  it('keeps preview navigation in /td and production links at root', () => {
    expect(href('/#route-map', true)).toBe('/td#route-map');
    expect(href('/glossary#credit-bank', true)).toBe('/td/glossary#credit-bank');
    expect(href('/guide/test', false)).toBe('/guide/test');
    expect(() => href('//evil.test')).toThrow();
    expect(new URL(freeHref('test')).searchParams.get('utm_source')).toBe('transferdesk');
  });
});
describe('Markdown and schedules', () => {
  it('keeps mobile captions full width and badge text contrast above 4.5', () => {
    const css = fs.readFileSync('components/transferdesk/transferdesk.module.css', 'utf8');
    expect(css).toContain('.cardTable caption { display: block; width: 100%; }');
    const light = css.split('@media (prefers-color-scheme: dark)')[0];
    const luminance = (hex: string) => hex.match(/../g)!.map(n => parseInt(n, 16) / 255)
      .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
      .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
    for (const i of [1, 2, 3, 4, 5]) {
      const bg = light.match(new RegExp(`--td-line-${i}: #([a-f0-9]{6})`))![1];
      const fg = i === 3 || i === 5 ? 'ffffff' : light.match(/--td-badge-text: #([a-f0-9]{6})/)![1];
      const [a, b] = [luminance(bg), luminance(fg)].sort((x, y) => y - x);
      expect((a + .05) / (b + .05)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('escapes HTML and rejects executable links', () => {
    expect(safeLink('javascript:alert(1)')).toBe(false);
    expect(safeLink('//evil.test')).toBe(false);
    const html = renderToStaticMarkup(<Inline text={'<script>alert(1)</script>'}/>);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
  it('preserves table captions and rejects malformed rows', () => {
    expect(parseBlocks('표 제목: 비교\n\n| 항목 | 값 |\n|---|---|\n| 가 | 나 |', '')[0]).toMatchObject({ type: 'table', caption: '비교' });
    expect(() => parseBlocks('| 가 | 나 |\n|---|---|\n| 하나 |', '')).toThrow();
  });
  it('preserves fact and experience distinctions', () => {
    const parsed = parseArticle('## 사실\n**확인한 사실** · 원문\n\n## 수험생들이 자주 말하는 것\n경험');
    expect(parsed.sections.map(s => s.kind)).toEqual(['fact', 'experience']);
  });
  it('uses Korea midnight and a two-week window, excludes past and unknown dates', () => {
    expect(koreaToday(new Date('2026-12-07T15:00:00Z'))).toBe('2026-12-08');
    const events = upcoming(data.notices, '2026-12-08');
    expect(events.length).toBeGreaterThan(0);
    expect(events.every(e => e.date >= '2026-12-08' && e.date < '2026-12-22')).toBe(true);
    expect(events.some(e => e.university === '성균관대' && e.item === '합격자 발표')).toBe(false);
    expect(upcoming(data.notices, '2028-01-01')).toEqual([]);
  });
});
