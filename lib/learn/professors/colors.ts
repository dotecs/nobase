/**
 * 교수별 대표 색. 화면에서 교수를 구별하는 강조색(탭 밑줄, 과목 이름, 표의 현재 줄 등)으로 쓴다.
 * light는 밝은 바탕, dark는 어두운 바탕에서 쓰는 값이다. 둘 다 바탕 위 글자로 읽히는 명도로 골랐다.
 * 색의 근거: 각 교수 카드의 옷·소품 색과 강의 커버·배경의 주조색.
 * 지금은 어드민 교수진 화면만 쓴다. 학습자 화면에서 쓰게 되면 등록부 열로 옮길지 먼저 정한다.
 */
export interface ProfessorColor{light:string;dark:string;name:string}
export const PROFESSOR_COLORS={
 maren:{light:'#b0703a',dark:'#e0a26b',name:'황토'},
 rio:{light:'#2f6fd6',dark:'#7aa8f5',name:'파랑'},
 ordin:{light:'#3a7396',dark:'#86bfe0',name:'강철 청색'},
 serin:{light:'#7c3aed',dark:'#b794f6',name:'보라'},
 isol:{light:'#0f8f86',dark:'#4fd1c5',name:'청록'},
 teo:{light:'#c2410c',dark:'#f59e6b',name:'주황'},
 nadia:{light:'#15803d',dark:'#6ee7a0',name:'녹색'},
 kael:{light:'#8a5a2b',dark:'#d6a46c',name:'호두'},
} as const satisfies Record<string,ProfessorColor>;
export const professorColor=(id:string):ProfessorColor|undefined=>(PROFESSOR_COLORS as Record<string,ProfessorColor>)[id];
