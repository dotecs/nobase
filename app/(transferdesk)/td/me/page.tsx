import { notFound, redirect } from 'next/navigation';
import { CommunityShell, MyActivity } from '@/components/transferdesk/Community';
import { JoinForm, LeaveForm, RenameForm } from '@/components/transferdesk/CommunityForms';
import site from '@/components/transferdesk/transferdesk.module.css';
import styles from '@/components/transferdesk/community.module.css';
import { community } from '@/content/transferdesk/community';
import { call, currentMe, safeNext, type MyItem } from '@/lib/transferdesk/community';
import { contentVisible, href } from '@/lib/transferdesk/settings';
import { join, leave, rename, signOut } from '../community/actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: '내 활동', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  if (!contentVisible(community.status)) notFound();
  const { signedIn, me } = await currentMe();
  if (!signedIn) redirect(`${href('/login')}?next=%2Fme`);
  const out = <form action={signOut}><button className={styles.button} data-tone="plain" type="submit">로그아웃</button></form>;
  if (!me) return <CommunityShell title="별명 정하기">
    <p className={site.intro}>게시판에서 쓸 별명을 정하면 시작할 수 있습니다.</p>
    <JoinForm action={join} next={safeNext((await searchParams).next)} rulesHref={href('/community/rules')}/><div className={styles.section}>{out}</div>
  </CommunityShell>;
  return <MyActivity me={me} items={await call<MyItem[]>('community_my_items')} signOut={out}
    rename={<RenameForm action={rename} nickname={me.nickname}/>} leave={<LeaveForm action={leave}/>}/>;
}
