import {InlineMath} from 'react-katex';
import {memoLines} from './memo-lines';
import {MemoReference} from './MemoReference';
import styles from '../chalk.module.css';
/** 손글씨 내용. 수식(tex)은 한 줄 그대로, 글(text)은 원고의 줄대로 그린다. */
export function MemoLines({text,tex}:{text?:string;tex?:string}){
 if(tex)return <span className={styles.memoLine} data-keep="true"><InlineMath math={'\\displaystyle '+tex}/></span>;
 return <>{memoLines(text??'').map((line,i)=>line.kind==='reference'?<MemoReference key={i} lead={line.lead} title={line.title}/>:<span key={i} className={styles.memoLine} data-keep={line.keep}>{line.text||'\u00a0'}</span>)}</>;
}
