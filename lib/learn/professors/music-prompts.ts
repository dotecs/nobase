/**
 * Suno에 붙여 넣을 교수별 배경음악 글. 어드민 교수진 화면에서만 쓴다.
 * Suno의 Simple 모드에 한 덩어리로 넣는 글이다(Instrumental 켜기). 곡 제목도 글 첫머리에서 지정한다.
 * - intro: 강의 인트로 화면(커버와 함께)에 나오는 곡. 그 과목을 시작하는 수강생의 마음을 끌어올린다.
 * - bgm: 강의 중 말소리 밑에 조용히 까는 학습 배경음악. 선율·고조 없이 일정하다. 잔잔하되 처지지 않게 82~96 bpm으로 잡는다.
 * 원칙: 용도를 첫 문장에 밝힌다. 메이플스토리 게임 배경음악은 '아련하고 따뜻한 느낌'으로만 가져오고 깜찍한 쪽은 뺀다.
 * 교수마다 주 악기가 다르고, 인트로와 bgm은 같은 악기 계열을 쓴다. 마렌의 두 글은 대표가 들어 보고 정한 글 그대로다.
 */
export interface MusicPrompt{intro:string;bgm:string}
interface Parts{
 name:string;subject:string;
 intro:{purpose:string;arrangement:string;mood:string;bpm:number;arc:string;ending:string;no:string;keep?:string};
 bgm:{arrangement:string;mood:string;image:string;tempo:string;no:string;keep?:string};
}
const FEEL='with the nostalgic, heartwarming feel of MapleStory game background music';
const KEEP='Keep the MapleStory nostalgia and warmth, but not the cute or playful side.';
const PARTS:Record<string,Parts>={
 maren:{name:'Maren',subject:'the basics',
  intro:{purpose:'A grand, uplifting orchestral opening for students making a determined fresh start on the basics.',arrangement:'A noble solo cello melody begins warm and low, then swells into a full string orchestra with French horns and soft timpani rolls.',mood:'Majestic, hopeful, dignified and wise, never rushed',bpm:72,arc:'builds to a broad, triumphant peak',ending:'strong, warm',no:'No piano, no music box, no bells, no electronic sounds, no vocals.'},
  bgm:{arrangement:'Soft sustained low strings with a gentle cello line and distant warm French horn',mood:'calm, steady and reassuring',image:'a patient old teacher sitting beside you',tempo:'A gentle, flowing pace with a soft steady pulse, around 84 bpm.',no:'No piano, no music box, no bells, no drums, no timpani, no electronic sounds, no vocals.'}},
 rio:{name:'Rio',subject:'functions',
  intro:{purpose:'A bright, curious opening for students about to discover how functions behave.',arrangement:'A light flute melody dances over pizzicato strings and celesta, then opens into a warm, full string section.',mood:'Lively, curious, warm and inviting, never loud or hurried',bpm:100,arc:'lifts into a bright, open peak',ending:'bright, clear',no:'No piano, no drums, no electronic sounds, no vocals.',keep:'Keep the MapleStory nostalgia and warmth: bright and light, but not childish.'},
  bgm:{arrangement:'Soft pizzicato strings and gentle celesta with an occasional quiet flute long note',mood:'light, airy and curious',image:'a friend sketching graphs beside you',tempo:'A gentle, flowing pace with a soft steady pulse, around 96 bpm.',no:'No piano, no drums, no electronic sounds, no vocals.',keep:'Keep the MapleStory nostalgia and warmth: bright and light, but not childish.'}},
 ordin:{name:'Ordin',subject:'algebra and geometry',
  intro:{purpose:'A stately, orderly opening for students learning to justify every step in algebra and geometry.',arrangement:'A measured harpsichord figure and a firm solo cello line grow into a dignified baroque string ensemble.',mood:'Rigorous, composed, noble and exact',bpm:80,arc:'builds in clear, even steps to a firm peak',ending:'firm, resonant',no:'No piano, no music box, no bells, no drums, no electronic sounds, no vocals.'},
  bgm:{arrangement:'Quiet harpsichord arpeggios over a low cello drone and soft strings',mood:'orderly, even and composed',image:'a careful teacher checking each condition beside you',tempo:'A gentle, flowing pace with a soft steady pulse, around 88 bpm.',no:'No piano, no music box, no bells, no drums, no electronic sounds, no vocals.'}},
 serin:{name:'Serin',subject:'differentiation',
  intro:{purpose:'A clear, elegant opening for students about to read the exact moment of change in differentiation.',arrangement:'A crisp solo violin melody over clear piano rises into a bright string ensemble.',mood:'Precise, poised, bright and decisive',bpm:88,arc:'sharpens to a clean, shining peak',ending:'clean, bright',no:'No music box, no bells, no drums, no electronic sounds, no vocals.'},
  bgm:{arrangement:'Soft clear piano with distant muted violin long notes and quiet strings',mood:'clear, poised and focused',image:'a precise teacher asking one question at a time',tempo:'A gentle, flowing pace with a soft steady pulse, around 88 bpm.',no:'No music box, no bells, no drums, no electronic sounds, no vocals.'}},
 isol:{name:'Isol',subject:'integration',
  intro:{purpose:'A flowing, gathering opening for students about to add small pieces into a whole in integration.',arrangement:'Gentle harp arpeggios and a warm string quartet enter one layer at a time until they fill out into a full, glowing string orchestra.',mood:'Serene, generous, flowing and patient',bpm:72,arc:'gathers layer by layer to a full, glowing peak',ending:'soft, full',no:'No piano, no music box, no bells, no drums, no electronic sounds, no vocals.'},
  bgm:{arrangement:'Slow harp arpeggios over soft sustained strings',mood:'smooth, serene and connected',image:'a gentle teacher gathering the pieces with you',tempo:'A gentle, flowing pace with a soft steady pulse, around 82 bpm.',no:'No piano, no music box, no bells, no drums, no electronic sounds, no vocals.'}},
 teo:{name:'Teo',subject:'linear algebra',
  intro:{purpose:'A clean, symmetrical opening for students about to see one object written in two ways in linear algebra.',arrangement:'Interlocking marimba and vibraphone patterns mirror each other, then a string ensemble joins and widens the pattern.',mood:'Even, clear, understated and quietly confident',bpm:100,arc:'expands in two mirrored phrases to a broad, balanced peak',ending:'tidy, balanced',no:'No piano, no music box, no drums, no electronic sounds, no vocals.'},
  bgm:{arrangement:'Soft marimba and vibraphone in an even repeating pattern over quiet sustained strings',mood:'neutral, steady and clear',image:'a calm teacher laying two notes side by side',tempo:'A gentle, flowing pace with a soft steady pulse, around 92 bpm.',no:'No piano, no music box, no drums, no electronic sounds, no vocals.'}},
 nadia:{name:'Nadia',subject:'multivariable calculus',
  intro:{purpose:'A broad, confident opening for students setting out step by step into multivariable calculus.',arrangement:'A strong French horn theme over a steady string ensemble opens into a wide, full orchestra, like a landscape coming into view.',mood:'Confident, grounded, expansive and steady, never rushed',bpm:84,arc:'climbs in firm steps to a wide, open peak',ending:'strong, warm',no:'No piano, no music box, no bells, no electronic sounds, no vocals.'},
  bgm:{arrangement:'Soft sustained strings with a quiet oboe line and distant French horn',mood:'grounded, steady and assured',image:'a capable guide marking the path beside you',tempo:'A gentle, flowing pace with a soft steady pulse, around 86 bpm.',no:'No piano, no music box, no bells, no drums, no electronic sounds, no vocals.'}},
 kael:{name:'Kael',subject:'engineering mathematics',
  intro:{purpose:'A warm, hands-on opening for students about to solve equations and check what the answers really do in engineering mathematics.',arrangement:'Fingerpicked acoustic guitar and a mellow clarinet melody over upright bass are joined by a warm string section.',mood:'Friendly, relaxed, resourceful and sincere',bpm:86,arc:'grows into a warm, open-hearted peak',ending:'gentle, warm',no:'No piano, no music box, no bells, no drums, no electronic sounds, no vocals.'},
  bgm:{arrangement:'Soft fingerpicked nylon guitar with low clarinet long notes and quiet upright bass',mood:'relaxed, warm and companionable',image:'a colleague looking over the same calculation beside you',tempo:'A gentle, flowing pace with a soft steady pulse, around 88 bpm.',no:'No piano, no music box, no bells, no drums, no electronic sounds, no vocals.'}},
};
const intro=({name,intro:i}:Parts)=>`Title: "${name}'s Intro". Instrumental background music for the intro screen of an online math lecture, ${FEEL}. ${i.purpose} ${i.arrangement} ${i.mood}, around ${i.bpm} bpm. A short memorable theme that starts right away, ${i.arc} and resolves on a ${i.ending} final chord. ${i.keep??KEEP} ${i.no}`;
const bgm=({name,subject,bgm:b}:Parts)=>`Title: "${name}'s Study BGM". Instrumental background music to play quietly under a spoken online math lecture, for students studying ${subject}, ${FEEL}. ${b.arrangement}, ${b.mood}, like ${b.image}. ${b.tempo} Sparse and unobtrusive: no catchy melody, no build-up, no climax, the same quiet volume from start to finish, so it never distracts from the voice. Smooth beginning and ending so it can loop. ${b.keep??KEEP} ${b.no}`;
export const musicPrompt=(id:string):MusicPrompt|undefined=>PARTS[id]?{intro:intro(PARTS[id]),bgm:bgm(PARTS[id])}:undefined;
