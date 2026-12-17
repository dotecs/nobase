import { notFound, redirect } from 'next/navigation';
import { community } from '@/content/transferdesk/community';
import { currentMe, type Me } from './community';
import { contentVisible, href } from './settings';

/** 로그인과 별명이 있어야 여는 화면의 앞문. 없으면 채우고 돌아오게 한다. */
export async function requireMember(next: string): Promise<Me> {
  if (!contentVisible(community.status)) notFound();
  const { signedIn, me } = await currentMe();
  if (!signedIn) redirect(`${href('/login')}?next=${encodeURIComponent(next)}`);
  if (!me) redirect(`${href('/me')}?next=${encodeURIComponent(next)}`);
  return me;
}
