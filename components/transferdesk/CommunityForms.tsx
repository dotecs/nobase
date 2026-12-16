'use client';
/// <reference types="react/canary" />

import { startTransition, useActionState, type ReactNode } from 'react';
import type { FormState } from '@/app/(transferdesk)/td/community/actions';
import { limits, reportReasons, tags } from '@/content/transferdesk/community';
import styles from './community.module.css';

type Action = (state: FormState, form: FormData) => Promise<FormState>;

/** 서버로 보내는 폼. 보낸 뒤에도 쓰던 내용을 지우지 않고, 스크립트가 꺼져 있어도 같은 자리로 보내진다. */
function ActionForm({ action, children, submit, tone, className }: {
  action: Action; submit: string; tone?: 'plain' | 'danger'; className?: string; children?: ReactNode | ((values: Record<string, string>) => ReactNode);
}) {
  const [state, dispatch, pending] = useActionState(action, {});
  return <form className={className ?? styles.form} action={dispatch} onSubmit={event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
    startTransition(() => dispatch(form));
  }}>
    {typeof children === 'function' ? children(state.values ?? {}) : children}
    {state.error && <p className={styles.error} role="alert">{state.error}</p>}
    <button className={styles.button} data-tone={tone} type="submit" disabled={pending}>{pending ? '보내는 중' : submit}</button>
  </form>;
}
const Hidden = ({ values }: { values: Record<string, string | number> }) => <>{Object.entries(values).map(([name, value]) => <input key={name} type="hidden" name={name} value={value}/>)}</>;

export function SignInForm({ action, next }: { action: Action; next: string }) {
  return <ActionForm action={action} submit="카카오로 로그인"><Hidden values={{ next }}/></ActionForm>;
}
export function JoinForm({ action, next, rulesHref }: { action: Action; next: string; rulesHref: string }) {
  return <ActionForm action={action} submit="시작하기">{values => <>
    <Hidden values={{ next }}/>
    <label className={styles.field}>별명<input name="nickname" required minLength={2} maxLength={limits.nickname} autoComplete="off" defaultValue={values.nickname}/><small>한글, 영문, 숫자로 2~12자. 실명이나 다른 곳에서 쓰는 아이디는 피해 주세요.</small></label>
    <label className={styles.check}><input type="checkbox" name="age" required defaultChecked={values.age === 'on'}/>만 14세 이상입니다.</label>
    <label className={styles.check}><input type="checkbox" name="rules" required defaultChecked={values.rules === 'on'}/><span><a href={rulesHref} target="_blank">이용 규칙</a>을 읽었고, 별명과 내가 쓴 글을 게시판에 보여 주는 데 동의합니다.</span></label>
  </>}</ActionForm>;
}
export function PostForm({ action, post, tag: initialTag }: { action: Action; tag?: string; post?: { id: number; tag: string; title: string; body: string } }) {
  return <ActionForm action={action} submit={post ? '고치기' : '올리기'}>{values => <>
    {post && <Hidden values={{ id: post.id }}/>}
    <fieldset className={styles.tagField}><legend>말머리</legend>{tags.map(tag => <label key={tag.id}><input type="radio" name="tag" value={tag.id} required defaultChecked={(values.tag ?? post?.tag ?? initialTag) === tag.id}/><span>{tag.name}</span><small>{tag.who}</small></label>)}</fieldset>
    <label className={styles.field}>제목<input name="title" required minLength={2} maxLength={limits.title} defaultValue={values.title ?? post?.title}/></label>
    <label className={styles.field}>본문<textarea name="body" required minLength={5} maxLength={limits.body} rows={14} defaultValue={values.body ?? post?.body}/></label>
    <p className={styles.caution}>이름, 연락처, 부대나 회사 이름은 적지 마세요. 본문의 주소는 링크로 바뀌지 않습니다.</p>
  </>}</ActionForm>;
}
export function CommentForm({ action, postId }: { action: Action; postId: number }) {
  return <ActionForm action={action} submit="댓글 올리기">{values => <><Hidden values={{ id: postId }}/>
    <label className={styles.field}>댓글 쓰기<textarea name="body" required maxLength={limits.comment} rows={3} defaultValue={values.body}/></label></>}</ActionForm>;
}
export function DeleteForm({ action, kind, id, postId }: { action: Action; kind: 'post' | 'comment'; id: number; postId: number }) {
  return <details className={styles.inline}><summary>지우기</summary><ActionForm action={action} submit="지우기" tone="danger"><Hidden values={{ kind, id, post: postId }}/>
    <p>지우면 되돌릴 수 없습니다.{kind === 'post' && ' 달린 댓글도 함께 보이지 않게 됩니다.'}</p></ActionForm></details>;
}
export function ReportForm({ action, kind, id, postId }: { action: Action; kind: 'post' | 'comment'; id: number; postId: number }) {
  return <details className={styles.inline}><summary>신고</summary><ActionForm action={action} submit="신고하기">{values => <><Hidden values={{ kind, id, post: postId }}/>
    <fieldset className={styles.reasons}><legend>까닭</legend>{reportReasons.map(([key, name]) => <label key={key}><input type="radio" name="reason" value={key} required defaultChecked={values.reason === key}/>{name}</label>)}</fieldset>
    <label className={styles.field}>설명(안 적어도 됩니다)<input name="detail" maxLength={limits.detail} defaultValue={values.detail}/></label></>}</ActionForm></details>;
}
export function RenameForm({ action, nickname }: { action: Action; nickname: string }) {
  return <ActionForm action={action} submit="별명 바꾸기">{values => <label className={styles.field}>새 별명<input name="nickname" required minLength={2} maxLength={limits.nickname} autoComplete="off" defaultValue={values.nickname ?? nickname}/><small>30일에 한 번 바꿀 수 있습니다. 지난 글의 별명도 함께 바뀝니다.</small></label>}</ActionForm>;
}
export function LeaveForm({ action }: { action: Action }) {
  return <ActionForm action={action} submit="게시판 그만두기" tone="danger">{values => <>
    <fieldset className={styles.reasons}><legend>내가 쓴 글과 댓글</legend>
      <label><input type="radio" name="posts" value="delete" defaultChecked={values.posts !== 'keep'}/>모두 지우기</label>
      <label><input type="radio" name="posts" value="keep" defaultChecked={values.posts === 'keep'}/>&ldquo;떠난 이용자&rdquo;로 남기기</label></fieldset>
    <label className={styles.check}><input type="checkbox" name="sure" required/>별명과 계정의 연결이 지워지고 되돌릴 수 없다는 것을 알고 있습니다.</label>
  </>}</ActionForm>;
}
export function OperateForm({ action, kind, id, status, restricted }: { action: Action; kind: 'post' | 'comment'; id: number; status: string; restricted: boolean }) {
  const options = status === 'deleted' ? [['dismiss', '신고 닫기(글쓴이가 지움)']] : [
    ...(status === 'visible' ? [['restore', '문제없음. 그대로 두기']] : [['restore', '되돌려 보이기']]),
    ['hide', '숨기기'], ['block:30', '임시조치 30일(권리 침해 삭제 요청)']];
  const people = [['restrict:7', '글쓴이 7일 제한'], ['restrict:30', '글쓴이 30일 제한'], ['restrict', '글쓴이 계속 제한'], ...(restricted ? [['unrestrict', '글쓴이 제한 풀기']] : [])];
  return <ActionForm action={action} submit="처리하기">{values => <><Hidden values={{ kind, id }}/>
    <fieldset className={styles.reasons}><legend>할 일</legend>{[...options, ...people].map(([value, name]) => <label key={value}><input type="radio" name="action" value={value} required defaultChecked={values.action === value}/>{name}</label>)}</fieldset>
    <label className={styles.field}>까닭<input name="reason" required={status !== 'deleted'} minLength={2} maxLength={200} defaultValue={values.reason}/><small>숨기거나 제한하면 이 글이 이용자에게 그대로 보입니다.</small></label></>}</ActionForm>;
}
