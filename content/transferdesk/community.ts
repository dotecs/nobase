/** 게시판의 공개 상태와 고정 값. 값을 바꾸면 supabase/migrations/072 의 check 도 같이 본다. */
export const community = { status: 'draft' as 'draft' | 'published', rulesVersion: '2026-12-16', pageSize: 20 };
export const tags = [
  { id: 'military', name: '군 복무 병행', who: '현역, 보충역, 복무를 앞둔 분' },
  { id: 'work', name: '직장 병행', who: '일을 하며 준비하는 분' },
  { id: 'campus', name: '학교 다니며 준비', who: '전적 대학을 다니는 분' },
  { id: 'credit', name: '학점은행제·독학사', who: '학점이나 학위를 따로 만드는 분' },
  { id: 'retry', name: '다시 도전', who: '한 번 이상 치르고 다시 준비하는 분' },
] as const;
export const tagName = (id: string) => tags.find(tag => tag.id === id)?.name ?? '';
export const reportReasons = [
  ['ad', '광고·홍보'], ['abuse', '욕설·비방'], ['privacy', '개인정보'], ['false', '거짓 정보'], ['other', '기타'],
] as const;
export const reasonName = (id: string) => reportReasons.find(([key]) => key === id)?.[1] ?? id;
export const limits = { title: 60, body: 5000, comment: 1000, nickname: 12, detail: 500 };
