/** A real 404 response, including before the transferdesk page shell is shipped. */
export function transferdeskNotFound(): Response {
  return new Response('<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>페이지를 찾을 수 없습니다 | 환승안내소</title></head><body><main><h1>환승안내소</h1><p>페이지를 찾을 수 없습니다.</p></main></body></html>', {
    status: 404,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' },
  });
}
