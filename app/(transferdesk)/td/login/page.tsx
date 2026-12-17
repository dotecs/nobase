import { notFound, redirect } from 'next/navigation';
import { CommunityShell } from '@/components/transferdesk/Community';
import { SignInForm } from '@/components/transferdesk/CommunityForms';
import site from '@/components/transferdesk/transferdesk.module.css';
import styles from '@/components/transferdesk/community.module.css';
import { community } from '@/content/transferdesk/community';
import { currentMe, safeNext } from '@/lib/transferdesk/community';
import { contentVisible, href } from '@/lib/transferdesk/settings';
import { signIn } from '../community/actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: '로그인', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[]; failed?: string }> }) {
  if (!contentVisible(community.status)) notFound();
  const query = await searchParams, next = safeNext(query.next);
  if ((await currentMe().catch(() => null))?.signedIn) redirect(href(next));
  return <CommunityShell title="로그인">
    <p className={site.intro}>글과 댓글을 쓸 때만 필요합니다. 읽기는 로그인 없이 할 수 있습니다.</p>
    {query.failed === '1' && <p className={styles.notice} role="alert">로그인을 마치지 못했습니다. 다시 해 주세요.</p>}
    <SignInForm action={signIn} next={next}/>
    <p className={styles.caution}>노베이스구조대와 같은 계정을 씁니다. 게시판에는 별명만 보이고, 이름과 전화번호는 묻지 않습니다.</p>
  </CommunityShell>;
}
