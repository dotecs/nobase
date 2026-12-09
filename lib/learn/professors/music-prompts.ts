/**
 * Suno에 붙여 넣을 교수별 배경음악 글. 어드민 교수진 화면에서만 쓴다.
 * 인트로는 강의 커버와 함께 나오는 곡(앞 8~12초를 잘라 씀), bgm은 강의 중 말소리 밑에 까는 곡이다.
 * 감성 기준은 메이플스토리 게임 배경음악이고, 교수마다 주 악기 두 개만 다르다. 고르는 기준은 docs/review/learn-professor-music-suno-prompts.md.
 */
export interface MusicPrompt{intro:string;bgm:string}
const STYLES:Record<string,MusicPrompt>={
 maren:{intro:'MapleStory game BGM feel, nostalgic cozy MMORPG town theme, warm felt piano and solo cello, gentle, 66 bpm, simple memorable motif, clear ending chord, acoustic, instrumental',bgm:'MapleStory game BGM feel, nostalgic cozy MMORPG field theme, very soft felt piano, low sustained cello, 60 bpm, sparse, no melody hook, no drums, quiet even dynamics, instrumental'},
 rio:{intro:'MapleStory game BGM feel, nostalgic cozy MMORPG town theme, celesta, pizzicato strings, light flute, curious and bright, 96 bpm, short rising motif, clear ending chord, instrumental',bgm:'MapleStory game BGM feel, nostalgic cozy MMORPG field theme, soft celesta, gentle pizzicato strings, 72 bpm, sparse, airy, no melody hook, no drums, quiet even dynamics, instrumental'},
 ordin:{intro:'MapleStory game BGM feel, nostalgic cozy MMORPG town theme, harpsichord and solo cello, measured baroque, dignified, 80 bpm, clear stepwise motif, firm ending cadence, instrumental',bgm:'MapleStory game BGM feel, nostalgic cozy MMORPG field theme, quiet harpsichord arpeggios, low cello drone, 66 bpm, sparse, no melody hook, no drums, quiet even dynamics, instrumental'},
 serin:{intro:'MapleStory game BGM feel, nostalgic cozy MMORPG town theme, solo violin and clear piano, crisp and elegant, 88 bpm, short pointed motif, clean ending chord, acoustic, instrumental',bgm:'MapleStory game BGM feel, nostalgic cozy MMORPG field theme, soft piano, distant muted violin long notes, 64 bpm, sparse, no melody hook, no drums, quiet even dynamics, instrumental'},
 isol:{intro:'MapleStory game BGM feel, nostalgic cozy MMORPG town theme, harp and warm string quartet, flowing, gathering, 72 bpm, rising layered motif, soft full ending chord, instrumental',bgm:'MapleStory game BGM feel, nostalgic cozy MMORPG field theme, slow harp arpeggios, soft sustained strings, 60 bpm, serene, no melody hook, no drums, smooth even dynamics, instrumental'},
 teo:{intro:'MapleStory game BGM feel, nostalgic cozy MMORPG town theme, marimba and vibraphone, minimalist interlocking pattern, 100 bpm, two mirrored phrases, tidy ending note, instrumental',bgm:'MapleStory game BGM feel, nostalgic cozy MMORPG field theme, soft marimba and vibraphone, minimalist repeating pattern, 70 bpm, no melody hook, no drums, quiet even dynamics, instrumental'},
 nadia:{intro:'MapleStory game BGM feel, nostalgic cozy MMORPG town theme, french horn and string ensemble, steady, confident, 84 bpm, broad stepwise motif, strong warm ending chord, instrumental',bgm:'MapleStory game BGM feel, nostalgic cozy MMORPG field theme, soft sustained strings, distant mellow french horn, 62 bpm, grounded, no melody hook, no drums, quiet even dynamics, instrumental'},
 kael:{intro:'MapleStory game BGM feel, nostalgic cozy MMORPG town theme, fingerpicked acoustic guitar, clarinet, upright bass, relaxed, 86 bpm, short swaying motif, gentle ending chord, instrumental',bgm:'MapleStory game BGM feel, nostalgic cozy MMORPG field theme, soft fingerpicked nylon guitar, low clarinet long notes, 64 bpm, sparse, no melody hook, no drums, quiet even dynamics, instrumental'},
};
export const musicPrompt=(id:string):MusicPrompt|undefined=>STYLES[id];
/** Suno 스타일 칸의 짧은 쪽 제한. */
export const MUSIC_STYLE_MAX=200;
/** Suno 가사 칸에 넣는 곡 구조 태그(가사는 없다). */
export const MUSIC_STRUCTURE={
 intro:'[Instrumental]\n[Short Intro]\n[Main Theme]\n[Final Chord]\n[End]',
 bgm:'[Instrumental]\n[Soft Intro]\n[Theme A]\n[Theme A Variation]\n[Theme A]\n[Fade Out]\n[End]',
} as const;
