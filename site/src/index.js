// 期間限定キャンペーンの配信側ゲート。
// HTML 以外はそのまま静的アセットへ渡す。HTML のうち <!--campaign--> を含むものだけ、
// サーバ時刻で期間外の枠を削り、Cache-Control: no-store にする（エッジに終了後のHTMLを残さない）。
// 失敗したときは枠を削らず元のHTMLを返す。ページ内スクリプトが hidden のまま期限外を出さない。
import { applyCampaignWindow, isHtmlDocumentPath } from '../campaign-window.mjs';

function responseInit(response, { noStore, bodyChanged }) {
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  if (bodyChanged) headers.delete('etag');
  if (noStore) {
    headers.set('cache-control', 'no-store');
    headers.set('cdn-cache-control', 'no-store');
  }
  return {
    status: response.status,
    statusText: response.statusText,
    headers,
  };
}

export default {
  async fetch(request, env) {
    if (!env || !env.ASSETS || typeof env.ASSETS.fetch !== 'function') {
      return new Response('assets binding missing', { status: 500 });
    }
    const url = new URL(request.url);
    if (request.method !== 'GET' || !isHtmlDocumentPath(url.pathname)) {
      return env.ASSETS.fetch(request);
    }

    let response;
    try {
      response = await env.ASSETS.fetch(request);
    } catch {
      return env.ASSETS.fetch(request);
    }
    const type = response.headers.get('content-type') || '';
    if (!response.ok || !type.includes('text/html')) return response;

    let html;
    try {
      html = await response.text();
    } catch {
      return env.ASSETS.fetch(request);
    }
    if (!html.includes('<!--campaign-->')) {
      return new Response(html, responseInit(response, { noStore: false, bodyChanged: false }));
    }
    let next = html;
    try {
      next = applyCampaignWindow(html, Date.now());
    } catch {
      next = html;
    }
    return new Response(next, responseInit(response, { noStore: true, bodyChanged: next !== html }));
  },
};
