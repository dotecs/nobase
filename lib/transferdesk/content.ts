import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import { lines } from '@/content/transferdesk/lines';
import { contentVisible } from './settings';
import { parseArticle } from './markdown';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const status = z.enum(['draft', 'published']);
const source = z.object({ label: z.string(), url: z.url().optional(), checked: date.optional(), note: z.string().optional() });
const common = z.object({ slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), title: z.string().min(1), description: z.string().optional(), published: date, updated: date, status });
const guideSchema = common.extend({
  line: z.enum(['basics', 'math', 'start', 'method', 'stuck']),
  transferTo: z.enum(['basics', 'math', 'start', 'method', 'stuck']).optional(),
  order: z.number().int().positive(), answer: z.string().trim().min(1),
  author: z.literal('han-cheolmin'), related: z.array(z.string()), sources: z.array(source),
  verified: z.object({ basis: z.string(), date }).optional(),
});
export type Guide = z.infer<typeof guideSchema> & { body: string };
export type About = z.infer<typeof common> & { body: string };
const glossarySchema = z.object({ status, title: z.string(), intro: z.string(), entries: z.array(z.object({
  id: z.string().regex(/^[a-z0-9-]+$/), term: z.string(), category: z.string(), definition: z.string(),
  aliases: z.array(z.string()).default([]), detail: z.string().optional(), related: z.array(z.string()).default([]),
  relatedPage: z.literal('/notices').optional(), source: z.string().optional(), unverified: z.boolean().default(false),
})) });
export type Glossary = z.infer<typeof glossarySchema>;
const eventDate = z.object({ text: z.string(), date: date.nullable() });
const noticesSchema = z.object({ status, year: z.number().int(), checked: date, universities: z.array(z.object({
  name: z.string(), application: z.object({ text: z.string(), start: date, end: date }),
  exam: eventDate, announcement: eventDate, state: z.enum(['예정', '확정']), checked: date,
  admissions: z.url(), notice: z.url(), guide: z.url(), guideNote: z.string().optional(), noticeNote: z.string().optional(),
})) });
export type Notices = z.infer<typeof noticesSchema>;
const root = path.join(process.cwd(), 'content/transferdesk');
const read = (name: string) => fs.readFileSync(path.join(root, name), 'utf8');

export function splitFrontmatter(text: string) {
  const match = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error('Missing transferdesk frontmatter');
  return { meta: parse(match[1]), body: match[2].trim() };
}
export function assertEditorialText(text: string) {
  // The supplied glossary explicitly defines these admissions terms. This narrow
  // exception is not permission to use "최초" in promotional claims.
  const prose = text.replace(/최초 합격(?:자 발표)?|최초합/g, '');
  if (/(?<![a-z0-9_])AI(?![a-z0-9_])|최저가|최초|유일|1기/i.test(prose)) {
    throw new Error('Forbidden transferdesk editorial wording');
  }
}
export function validateGuides(guides: Guide[]) {
  const ids = new Set<string>();
  for (const guide of guides) {
    guideSchema.parse(guide);
    if (ids.has(guide.slug)) throw new Error(`Duplicate guide: ${guide.slug}`);
    ids.add(guide.slug);
    assertEditorialText([guide.title, guide.answer, guide.description, guide.body].join('\n'));
    parseArticle(guide.body);
    const station = lines.flatMap(line => line.stations.map(s => ({ ...s, line: line.id }))).find(s => s.slug === guide.slug);
    if (!station || station.line !== guide.line) throw new Error(`Unmapped guide: ${guide.slug}`);
  }
  for (const guide of guides) for (const related of guide.related) {
    if (!ids.has(related)) throw new Error(`Unknown related guide: ${related}`);
  }
}
export function loadContent() {
  const guides = fs.readdirSync(path.join(root, 'guide')).filter(name => name.endsWith('.md')).sort().map(name => {
    const { meta, body } = splitFrontmatter(read(`guide/${name}`));
    const guide = { ...guideSchema.parse(meta), body };
    if (`${guide.slug}.md` !== name) throw new Error(`Guide filename mismatch: ${name}`);
    return guide;
  });
  validateGuides(guides);
  const aboutRaw = splitFrontmatter(read('about.md'));
  const about = { ...common.parse(aboutRaw.meta), body: aboutRaw.body };
  assertEditorialText(about.body);
  parseArticle(about.body);
  const glossary = glossarySchema.parse(parse(read('glossary.yaml')));
  const termIds = new Set<string>();
  for (const entry of glossary.entries) {
    if (termIds.has(entry.id)) throw new Error(`Duplicate glossary id: ${entry.id}`);
    termIds.add(entry.id);
    assertEditorialText(JSON.stringify(entry));
    for (const slug of entry.related) if (!guides.some(g => g.slug === slug)) throw new Error(`Unknown glossary related guide: ${slug}`);
  }
  const notices = noticesSchema.parse(parse(read('notices.yaml')));
  return { guides, about, glossary, notices };
}
export function visibleGuides(preview?: boolean) {
  return loadContent().guides.filter(guide => contentVisible(guide.status, preview));
}
