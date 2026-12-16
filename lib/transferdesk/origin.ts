import { headers } from 'next/headers';
import { TRANSFERDESK_ORIGIN, hostnameFromHost, isPreviewHost } from './routing';

/** 로그인 뒤 돌아올 주소의 앞부분. 운영은 늘 고정 주소고, 검토용 주소만 요청에서 읽는다. */
export async function signInOrigin(): Promise<string> {
  const host = (await headers()).get('host') ?? '';
  if (process.env.VERCEL_ENV === 'production' || !isPreviewHost(hostnameFromHost(host))) return TRANSFERDESK_ORIGIN;
  return `${host.endsWith('.vercel.app') ? 'https' : 'http'}://${host}`;
}
