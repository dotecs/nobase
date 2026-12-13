import styles from '../chalk.module.css';
/** 강의 참조 두 줄: 윗줄 "개념 →"은 작고 옅게, 아랫줄 강의 제목은 꺾지 않는다(번호와 제목이 갈라지지 않게). */
export function MemoReference({lead,title}:{lead:string;title:string}){
 return <span className={styles.memoReference} data-memo-reference><span className={styles.memoReferenceLead}>{lead}</span><span className={styles.memoReferenceTitle}>{title}</span></span>;
}
