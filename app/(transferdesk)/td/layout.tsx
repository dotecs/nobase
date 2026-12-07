import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://transferdesk.net'),
  title: { absolute: '환승안내소 | 편입 가이드', template: '%s | 환승안내소' },
  description: '편입을 준비하며 묻게 되는 질문에 하나씩 답합니다.',
  icons: { icon: [], apple: [] },
  robots: { index: false, follow: false },
};

export default function TransferdeskLayout({ children }: { children: React.ReactNode }) {
  return children;
}
