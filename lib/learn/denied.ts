import { COHORT_CLOSED_API_ERROR } from '@/lib/cohort-closure';

export const LEARN_NOT_ENROLLED_MESSAGE = '코칭 과정 등록 후 이용할 수 있습니다.';

/** 학습 서비스 접근이 거부된 이유에 맞는 학습자 안내문. 종료된 기수의 학생에게는 등록 안내 대신 종료 안내를 보여 준다. */
export const learnDeniedMessage = (access: { reason: string } | null | undefined) =>
  access?.reason === 'cohort_closed' ? COHORT_CLOSED_API_ERROR : LEARN_NOT_ENROLLED_MESSAGE;
