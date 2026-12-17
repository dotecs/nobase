// Style warnings collected from repeated review feedback (docs/learning-studio-lesson-production-manual.md §9).
// Each rule maps to a correction the 대표 has had to request more than once; lesson-check prints them as WARN.
type Action = Record<string, unknown> & { type: string };
type Sentence = { id: string; role?: string; text: string; tts?: string; cue?: { actions?: Action[] } };
type Item = { id: string; tex?: string; text?: string; position?: { x?: number; y?: number }; group?: string };
type Scene = { id: string; stage: { type: string; items?: Item[]; problem?: string }; narration: Sentence[] };

const texVisible = (tex: string) => tex.replace(/\\(?:[dt]?frac|sqrt|text|mathrm|p)(?![a-zA-Z])/g, '').replace(/\\[a-zA-Z]+/g, 'X').replace(/\\./g, ' ').replace(/[{}^_]/g, '').length;
const NUM ='(?:일|이|삼|사|오|육|칠|팔|구|십|영)';
const rules: Array<{ code: string; test: (s: Sentence, scene: Scene) => string | null }> = [
  { code: 'tts-tease', test: s => /\[(?:short )?pause\][^.?!\[\]]*(?:…|\.{3})/.test(s.tts ?? '') ? '멈춤 바로 뒤 말줄임표 금지 — 뜸이 겹쳐 과장되게 들린다, 답을 바로 말한다 (§9 25-3)' : null },
  { code: 'tts-emphasis', test: s => /\[[^\]]*emphasi[sz]/i.test(s.tts ?? '') ? '강조 지시어 금지 — 쉼표·[short pause]로 대신 (§4)' : null },
  { code: 'tts-plus-run', test: s => new RegExp(NUM + '플러스' + NUM).test(s.tts ?? '') ? '숫자끼리 덧셈은 "삼 더하기 오"처럼 띄어 읽기 (§4)' : null },
  { code: 'tts-long-run', test: s => { const m = (s.tts ?? '').match(/[가-힣]{9,}/g)?.find(w => /루트|플러스마이너스/.test(w)); return m ? `"${m}" 붙여 읽기 길음 — 의미 단위로 띄우기 (§4)` : null; } },
  { code: 'tts-ordered-pair', test: s => /\(\s*-?[\w\\]+(?:_\d)?\s*,\s*-?[\w\\]+(?:_\d)?\s*\)/.test(s.text) && !/콤마/.test(s.tts ?? '') ? '순서쌍 (a, b)는 "에이 콤마 비"로 읽기 (§9)' : null },
  { code: 'tts-subscript', test: s => /_\{?[1-9]/.test(s.text) && /(?:엑스|와이|에프|에이|비) (?:일|이|삼|사)(?=[ ,.은는이가을를의]|$)/.test(s.tts ?? '') ? '아래첨자는 영어로 — x₁ "엑스 원", x₂ "엑스 투", x₃ "엑스 쓰리" (§9)' : null },
  { code: 'tts-gyojeom', test: s => /교점/.test(s.tts ?? '') ? '"교점"은 [교쩜] — tts에는 "교쩜"으로 (§9)' : null },
  { code: 'spoken-formula', test: (s, scene) => scene.stage.type !== 'quiz' && /\$[^$]*[^\s$]\s*=\s*[^\s$][^$]*\$/.test(s.text) && !(s.cue?.actions ?? []).some(a => ['handwrite','reveal','move','callout','underline','circle','highlight'].includes(a.type) && !('target' in a && typeof a.target === 'string' && a.target.startsWith('axis:'))) ? '말하는 식이 칠판에 새로 나타나지 않음 — 이미 보이는 식이면 무시, 아니면 handwrite/reveal (§9)' : null },
  { code: 'tts-compound', test: s => /일대일대응|일대일함수/.test(s.tts ?? '') ? '"일대일 대응"처럼 띄어 쓰기(일대 일대응으로 끊겨 읽힘) (§9)' : null },
  { code: 'tts-saisiot', test: s => /지수법칙/.test(s.tts ?? '') ? '"지수 법칙"으로 띄어 쓰기(지숫법칙 발음 방지) (§4)' : null },
  { code: 'tts-paren-reading', test: s => /괄호 (?!안|모두|사이|밖)/.test(s.tts ?? '') ? '식을 읽을 때 "괄호"는 빼고 "엑스 더하기 이 곱하기 삼엑스 마이너스 이"처럼 (§9)' : null },
  { code: 'memo-times-mark', test: s => (s.cue?.actions ?? []).some(a => a.type === 'handwrite' && typeof a.tex === 'string' && /\\times\s*$/.test(a.tex as string)) ? '틀림 표시로 \\times 금지(곱하기와 혼동) — "\\neq 11"처럼 (§9)' : null },
  { code: 'root-count', test: s => /근의 개수|(?<!["“])근이 (?:[01]개|하나|한 개)/.test(s.text) ? '근은 개수가 아니라 종류로 말하기 (§1)' : null },
  { code: 'memo-rotate', test: s => (s.cue?.actions ?? []).some(a => a.type === 'handwrite' && a.rotate !== undefined && a.rotate !== 0) ? '손글씨 기울이지 않기 (§3)' : null },
  { code: 'memo-coord-arrow', test: (s, scene) => !['graph','slider'].includes(scene.stage.type) && (s.cue?.actions ?? []).some(a => a.type === 'handwrite' && a.arrow_to && typeof a.arrow_to === 'object' && !('target' in (a.arrow_to as object))) ? '손글씨 arrow_to는 좌표 대신 {target, anchor} (§3)' : null },
  { code: 'memo-long-line', test: s => { const long = (s.cue?.actions ?? []).find(a => a.type === 'handwrite' && typeof a.text === 'string' && (a.text as string).split('\n').some(line => line.length > 22)); return long ? '손글씨 한 줄 22자 초과 — \\n으로 끊기 (§3)' : null; } },
  // 강의 참조는 '개념 →' 줄 바로 다음 줄에 강의 제목만 둔다(화면이 두 줄을 한 덩이로 묶는다 — components/studio/chalk/memo-lines.ts).
  { code: 'memo-ref-order', test: s => { const bad = (s.cue?.actions ?? []).some(a => a.type === 'handwrite' && typeof a.text === 'string' && (a.text as string).split('\n').some((line, i, lines) => /\{\{강:/.test(line) && (!/^개념\s*(?:→|->)$/.test((lines[i - 1] ?? '').trim()) || !/^\{\{강:[^{}]+\}\}$/.test(line.trim())))); return bad ? '강의 참조는 "개념 →" 줄 다음 줄에 {{강:…}}만 — 다른 글자와 섞지 않기 (§3)' : null; } },
  // tex 손글씨도 줄바꿈된다(rm-09 s5-3 "2×4=8, 3×3=9 → 9−8=1 ✓"가 두 줄로 깨짐). 보이는 글자 수로 근사.
  { code: 'memo-long-tex', test: s => { const long = (s.cue?.actions ?? []).find(a => a.type === 'handwrite' && typeof a.tex === 'string' && !/\\begin/.test(a.tex as string) && texVisible(a.tex as string) > 18); return long ? `손글씨 수식 "${long.tex}" 길음 — 한 식만 남기고 줄이기 (§9)` : null; } },
  { code: 'memo-example-lifetime', test: s => /예를 들어|넣으면|대입/.test(s.tts ?? '') && (s.cue?.actions ?? []).some(a => a.type === 'handwrite' && !a.arrow_to && a.until === undefined && a.ttl_ms === undefined) ? '예시·대입 필기는 until:"sentence" (§3)' : null },
  // 위아래 두 줄 배열(크로스 곱 대각선)은 직선 화살표가 맞다 — 여러 줄 tex(\\) 항이 끝점이면 제외.
  { code: 'arrow-straight-items', test: (s, scene) => { const item = (t: unknown) => scene.stage.items?.find(i => i.id === String(t).slice(5).split('/')[0]); const multi = (t: unknown) => /\\\\/.test(item(t)?.tex ?? ''); const rowY = (t: unknown) => item(t)?.position?.y; const apart = (a: unknown, b: unknown) => { const ya = rowY(a), yb = rowY(b); return ya !== undefined && yb !== undefined && Math.abs(ya - yb) > 0.05; }; return (s.cue?.actions ?? []).some(a => a.type === 'arrow' && typeof a.from === 'string' && typeof a.to === 'string' && String(a.from).startsWith('item:') && String(a.to).startsWith('item:') && !a.bend && !multi(a.from) && !multi(a.to) && !apart(a.from, a.to)) ? '같은 줄 항끼리 화살표는 bend:"up" (§3)' : null; } },
];

export function styleWarnings(scene: Scene): string[] {
  const out: string[] = [];
  for (const sentence of scene.narration) for (const rule of rules) { const message = rule.test(sentence, scene); if (message) out.push(`${sentence.id} [${rule.code}] ${message}`); }
  // 조작 장면은 마지막 문장에서 무엇을 해 보고 언제 '계속'을 누르는지 말한다 — 말없이 멈추면 고장으로 보인다(rm-11 s4).
  const last = scene.narration.at(-1);
  if (scene.stage.type === 'slider' && last && !/계속/.test(last.text)) out.push(`${last.id} [slider-continue] 슬라이더 장면은 끝에서 멈춘다 — 마지막 문장에 "직접 움직여 … 계속을 누르세요" 안내 (§9)`);
  // 문제풀이 풀이 장면(learning-studio-worked-lesson-manual.md): 화면은 시험지, 음성은 푸는 사람의 머릿속.
  const roles = scene.narration.map(sentence => sentence.role);
  if (scene.stage.type === 'steps' && roles.includes('write')) {
    if (!scene.stage.problem) out.push(`${scene.id} [worked-problem] 풀이 장면에는 문제를 위에 고정한다 — steps.problem (문제풀이 매뉴얼 §1)`);
    if (!roles.slice(0, roles.indexOf('write')).includes('think')) out.push(`${scene.id} [worked-scan] 첫 줄을 적기 전에 문제에 들어가며 하는 생각(무엇부터 적는지)이 없다 (문제풀이 매뉴얼 §2)`);
    roles.forEach((role, i) => { if (role === 'write' && roles[i - 1] === 'write') out.push(`${scene.narration[i].id} [worked-reason] 줄과 줄 사이에 다음 줄로 넘어가는 근거 문장이 없다 (문제풀이 매뉴얼 §2)`); });
    for (const sentence of scene.narration) {
      if (/유형입니다|번역할 (?:곳|말)/.test(sentence.text)) out.push(`${sentence.id} [worked-tone] 풀이 해설이 아니라 줄을 적는 이유를 말한다 (문제풀이 매뉴얼 §2)`);
      if (/thinking aloud|pondering|hesitant/i.test(sentence.tts ?? '') || /것 같(?:네요|습니다|아요)|겠네요|[가-힣]네요[.,]/.test(sentence.text)) out.push(`${sentence.id} [worked-acting] 생각하는 척하는 연기 금지 — [thinking aloud] 같은 지시어와 "~네요", "~것 같습니다" 없이 담담하게 (문제풀이 매뉴얼 §2)`);
    }
    if (scene.stage.problem && scene.narration.some(sentence => sentence.cue?.actions?.some(action => action.type === 'highlight'))) out.push(`${scene.id} [worked-highlight] 시험지 지면에서는 highlight를 쓰지 않는다 — 앞에 적은 줄이 흐려진다. 밑줄·동그라미로 (문제풀이 매뉴얼 §1)`);
    const last = [...scene.narration].reverse().find(sentence => sentence.role === 'write');
    if (last && !scene.narration.slice(scene.narration.indexOf(last) + 1).some(sentence => /문제를 다시|구하라는/.test(sentence.text))) out.push(`${scene.id} [worked-lookback] 답을 적은 뒤 문제를 다시 보는 문장이 없다 (문제풀이 매뉴얼 §2)`);
  }
  const title = (scene as Scene & { title?: string }).title;
  if (title && (title.length > 18 || title.includes(' — '))) out.push(`${scene.id} [scene-title] 장면 제목은 목차에 보인다 — 18자 이내 명사구, " — 설명" 없이 (§9)`);
  const rowItems = scene.stage.type !== 'board' ? [] : (scene.stage.items ?? []).filter(item => !item.group && item.tex && item.position?.y !== undefined);
  const byRow = new Map<number, number>();
  for (const item of rowItems) { const key = Math.round((item.position!.y as number) * 50); byRow.set(key, (byRow.get(key) ?? 0) + 1); }
  if ([...byRow.values()].some(count => count >= 3)) out.push(`${scene.id} [items-no-group] 한 줄에 수식 item 3개 이상 — 한 식이면 group:"expr"로 자동 배치, 일부러 띄운 것이면 무시 (§2)`);
  return out;
}
