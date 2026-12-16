import {FiRefreshCw,FiVolumeX} from 'react-icons/fi';
import styles from './voice-notice.module.css';
/** 설명 음성을 못 불러왔을 때 무대 오른쪽 위에 뜨는 안내. 소리가 돌아오면 사라진다. */
export function VoiceNotice({loading,onRetry}:{loading:boolean;onRetry:()=>void}){
 return <div className={styles.notice} role="status" data-voice-notice><FiVolumeX aria-hidden="true"/><span>음성을 불러오지 못했어요</span><button type="button" disabled={loading} onClick={onRetry}><FiRefreshCw aria-hidden="true"/>{loading?'불러오는 중':'다시 불러오기'}</button></div>;
}
