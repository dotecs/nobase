'use client';

import { useEffect, useRef, useState } from 'react';
import { FaBook } from 'react-icons/fa';
import styles from './CourseCard.module.css';

/**
 * 강좌 썸네일. 이미지가 없거나 불러오지 못해도 같은 비율의 자리를 유지한다.
 * 제목은 카드 본문에 따로 있으므로 이미지는 장식으로 취급한다.
 */
export default function CourseThumbnail({ url }: { url?: string | null }) {
  const [failed, setFailed] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setFailed(false);
    // 하이드레이션 전에 이미 실패한 이미지는 onError가 다시 오지 않으므로 직접 확인.
    const image = imageRef.current;
    if (image && image.complete && image.naturalWidth === 0) setFailed(true);
  }, [url]);

  return (
    <div className={styles.thumbnail}>
      <FaBook className={styles.thumbnailIcon} aria-hidden="true" />
      {url && !failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imageRef}
          src={url}
          alt=""
          loading="lazy"
          className={styles.thumbnailImage}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
