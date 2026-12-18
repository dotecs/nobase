import { home } from '@/content/home';
import type { ProgramView } from '@/lib/programs';
import ProgramCard from '@/components/ProgramCard/ProgramCard';
import styles from './ProgramExplorer.module.css';

/** 프로그램 카드 목록. 과정이 적어 분류 선택 없이 전부 보여 준다. */
export default function ProgramExplorer({ programs, enrolledHrefs = {} }: { programs: ProgramView[]; enrolledHrefs?: Record<string, string> }) {
  return <div className={styles.explorer}>
    <div className={styles.grid}>{programs.map(program => <ProgramCard key={program.slug} program={program} enrolledHref={program.courseId ? enrolledHrefs[program.courseId] : undefined} />)}</div>
    <p className={styles.note}>{home.programs.note}</p>
  </div>;
}
