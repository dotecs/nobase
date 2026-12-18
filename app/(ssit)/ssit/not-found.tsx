import { Shell } from '@/components/ssit/Shell';
import s from '@/components/ssit/ssit.module.css';

export default function NotFound() {
  return <Shell><div className={s.pageHead}><div className={s.wrap}><h1>페이지를 찾을 수 없습니다</h1></div></div></Shell>;
}
