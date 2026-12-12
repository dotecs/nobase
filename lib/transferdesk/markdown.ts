/** Deliberately small, escaped Markdown dialect used by the supplied drafts.
 * No raw HTML, scripts, images or embedded components are executed. */
export type Block =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'table'; caption: string; headers: string[]; rows: string[][] };
export type Section = { title: string; kind?: 'fact' | 'experience' | 'opinion'; blocks: Block[] };
const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim());
export function parseBlocks(text: string, defaultCaption: string): Block[] {
  const rows = text.trim().split('\n');
  const blocks: Block[] = [];
  let caption = '';
  for (let i = 0; i < rows.length;) {
    const line = rows[i].trim();
    if (!line) { i++; continue; }
    if (line.startsWith('표 제목: ')) { caption = line.slice(6); i++; continue; }
    if (line.startsWith('### ')) { blocks.push({ type: 'heading', text: line.slice(4) }); i++; continue; }
    if (line.startsWith('|') && rows[i + 1]?.trim().startsWith('|')) {
      const headers = cells(line);
      if (!cells(rows[i + 1]).every(cell => /^:?-+:?$/.test(cell))) throw new Error('Invalid Markdown table separator');
      i += 2;
      const body: string[][] = [];
      while (i < rows.length && rows[i].trim().startsWith('|')) {
        const row = cells(rows[i++]);
        if (row.length !== headers.length) throw new Error('Invalid Markdown table width');
        body.push(row);
      }
      blocks.push({ type: 'table', caption: caption || defaultCaption, headers, rows: body }); caption = ''; continue;
    }
    if (/^(?:- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line); const items: string[] = [];
      const pattern = ordered ? /^\d+\. / : /^- /;
      while (i < rows.length && pattern.test(rows[i].trim())) items.push(rows[i++].trim().replace(pattern, ''));
      blocks.push({ type: 'list', ordered, items }); continue;
    }
    const paragraph: string[] = [line]; i++;
    while (i < rows.length && rows[i].trim() && !/^(?:### |\||- |\d+\. |표 제목: )/.test(rows[i].trim())) paragraph.push(rows[i++].trim());
    blocks.push({ type: 'paragraph', text: paragraph.join('\n') });
  }
  if (caption) throw new Error('Caption has no table');
  return blocks;
}
export function parseArticle(body: string) {
  const parts = body.replace(/\r\n/g, '\n').split(/^## /m);
  const intro = parseBlocks(parts.shift() || '', '안내');
  const sections: Section[] = parts.map(part => {
    const separator = part.indexOf('\n');
    const title = part.slice(0, separator).trim(); const prose = part.slice(separator + 1).trim();
    const kind = title === '수험생들이 자주 말하는 것' ? 'experience' : title === '강사 의견' ? 'opinion' : prose.startsWith('**확인한 사실**') ? 'fact' : undefined;
    return { title, kind, blocks: parseBlocks(prose, title) };
  });
  return { intro, sections };
}
export function safeLink(value: string): boolean {
  return /^https?:\/\/[^\s]+$/.test(value) || /^\/(?!\/)[a-z0-9/#?=&%-]+$/i.test(value);
}
