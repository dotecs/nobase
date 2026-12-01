import type {PersonaBody,ProfessorRow} from './personas';
const body=(gender:PersonaBody['gender'],apparent_age:string):PersonaBody=>({gender,apparent_age,look:{body:'보통 키',face_hair:'짧은 머리',outfit:'재킷',gesture:'손으로 짚는다'},voice_tone:'중음. 설명한다.',endings:'여러분',method:'수업',signature_line:'“대사”',limit:'한계',self_correction:'“교정”',never:'금지',tastes:['취향'],wrong_answers:['오답'],humor:['유머'],relations:['관계'],props:[{name:'관측 렌즈',does:'확대',not:'기능 없음'}]});
export const professorRowsFixture=():ProfessorRow[]=>[
 {id:'maren',subject_id:'basic',sort:1,name:'마렌 토브',intro:'첫 줄부터',registered:true,voice:null,background:null,music:null,portrait:null,persona:body('female','50대 초반'),card_version:'0.3.5',updated_at:'2026-11-29T00:00:00Z',updated_by:null},
 {id:'serin',subject_id:'diff',sort:4,name:'세린 아르크',intro:'변화의 순간',registered:false,voice:null,background:null,music:null,portrait:null,persona:body('female','30대 중반'),card_version:'0.3.5',updated_at:'2026-11-29T00:00:00Z',updated_by:null},
];
