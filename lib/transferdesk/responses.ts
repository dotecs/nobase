import { settings } from './settings';

/** Edge-safe 404: blocked host paths never enter the nobase layout or session. */
export function transferdeskNotFound(preview = false): Response {
  const home = preview ? '/td' : '/';
  return new Response(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><link rel="icon" href="/transferdesk/icon.svg"><title>페이지를 찾을 수 없습니다 | 환승안내소</title><style>
    :root{color-scheme:light}body{margin:0;background:#fff;color:#151515;font:16px/1.75 system-ui,sans-serif;word-break:keep-all}header,main,footer{max-width:720px;margin:auto;padding:24px}header{border-bottom:2px solid #151515}footer{border-top:1px solid #dddcd6}header a{font-size:24px;font-weight:800}main{min-height:45vh}a{color:inherit;text-underline-offset:4px}footer{font-size:14px}h1{font-size:30px}
    </style></head><body><header><a href="${home}">환승안내소</a></header><main><h1>페이지를 찾을 수 없습니다</h1><p>아직 준비 중이거나 없는 주소입니다.</p><a href="${home}">노선도로 돌아가기</a></main><footer><p>${settings.operator}</p><a href="${preview ? '/td/about' : '/about'}">운영 원칙</a></footer></body></html>`, {
    status: 404,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' },
  });
}
