import { notFound } from 'next/navigation';

// 정적 상세 경로에 없는 주소도 SSIT 레이아웃 안에서 404로 처리한다.
export default function MissingPage() {
  notFound();
}
