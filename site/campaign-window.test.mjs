import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyCampaignWindow,
  inWindow,
  includeAtBuild,
  isHtmlDocumentPath,
  parseCampaignInstant,
} from './campaign-window.mjs';
import worker from './src/index.js';

const START = '2026-11-20T00:00:00+09:00';
const END = '2026-12-07T23:59:59+09:00';
const END_MS = Date.parse(END);
const MIDNIGHT = Date.parse('2026-12-08T00:00:00+09:00');

function block(start, end, id = 'sample') {
  return (
    '<!--campaign-->' +
    '<style data-campaign-style>.campaign[hidden]{display:none !important}</style>' +
    `<aside class="campaign" data-campaign="${id}" data-start="${start}" data-end="${end}" hidden>` +
    `<a href="https://www.amazon.co.jp/b?node=1&amp;tag=sunpou-22">sample</a>` +
    '</aside>' +
    '<script data-campaign-clock>void 0;</script>' +
    '<!--/campaign-->'
  );
}

test('終了ちょうどは表示、2026-12-08 00:00:00 JST は非表示', () => {
  assert.equal(inWindow(START, END, END_MS), true);
  assert.equal(inWindow(START, END, END_MS + 1), false);
  assert.equal(inWindow(START, END, MIDNIGHT), false);
  assert.equal(MIDNIGHT - END_MS, 1000);
  assert.equal(includeAtBuild(END, END_MS), true);
  assert.equal(includeAtBuild(END, MIDNIGHT), false);
  assert.equal(inWindow(START, END, Date.parse(START)), true);
  assert.equal(inWindow(START, END, Date.parse(START) - 1), false);
});

test('ダッシュエックス文庫枠は開始ちょうどから終了ちょうどまで', () => {
  const start = '2026-12-22T00:00:00+09:00';
  const end = '2027-01-04T23:59:59+09:00';
  const endMs = Date.parse(end);
  const after = Date.parse('2027-01-05T00:00:00+09:00');
  assert.equal(inWindow(start, end, Date.parse(start) - 1), false);
  assert.equal(inWindow(start, end, Date.parse(start)), true);
  assert.equal(inWindow(start, end, endMs), true);
  assert.equal(inWindow(start, end, endMs + 1), false);
  assert.equal(inWindow(start, end, after), false);
  assert.equal(after - endMs, 1000);
  assert.equal(includeAtBuild(end, endMs), true);
  assert.equal(includeAtBuild(end, after), false);
});

test('カドカワ祭第1弾は開始ちょうどから終了ちょうどまで', () => {
  const start = '2026-12-25T00:00:00+09:00';
  const end = '2027-01-07T23:59:59+09:00';
  const endMs = Date.parse(end);
  const after = Date.parse('2027-01-08T00:00:00+09:00');
  assert.equal(inWindow(start, end, Date.parse(start) - 1), false);
  assert.equal(inWindow(start, end, Date.parse(start)), true);
  assert.equal(inWindow(start, end, endMs), true);
  assert.equal(inWindow(start, end, endMs + 1), false);
  assert.equal(inWindow(start, end, after), false);
  assert.equal(includeAtBuild(end, endMs), true);
  assert.equal(includeAtBuild(end, after), false);
});

test('インプレス第3弾は開始ちょうどから終了ちょうどまで', () => {
  const start = '2026-12-28T00:00:00+09:00';
  const end = '2027-01-03T23:59:59+09:00';
  const endMs = Date.parse(end);
  const after = Date.parse('2027-01-04T00:00:00+09:00');
  assert.equal(inWindow(start, end, Date.parse(start) - 1), false);
  assert.equal(inWindow(start, end, Date.parse(start)), true);
  assert.equal(inWindow(start, end, endMs), true);
  assert.equal(inWindow(start, end, endMs + 1), false);
  assert.equal(inWindow(start, end, after), false);
  assert.equal(after - endMs, 1000);
  assert.equal(includeAtBuild(end, endMs), true);
  assert.equal(includeAtBuild(end, after), false);
});

test('講談社111円セールは開始ちょうどから終了ちょうどまで', () => {
  const start = '2027-01-01T00:00:00+09:00';
  const end = '2027-01-14T23:59:59+09:00';
  const endMs = Date.parse(end);
  const after = Date.parse('2027-01-15T00:00:00+09:00');
  assert.equal(inWindow(start, end, Date.parse(start) - 1), false);
  assert.equal(inWindow(start, end, Date.parse(start)), true);
  assert.equal(inWindow(start, end, endMs), true);
  assert.equal(inWindow(start, end, endMs + 1), false);
  assert.equal(inWindow(start, end, after), false);
  assert.equal(after - endMs, 1000);
  assert.equal(includeAtBuild(end, endMs), true);
  assert.equal(includeAtBuild(end, after), false);
});

test('BOMBデジタル写真集セールは開始ちょうどから終了ちょうどまで', () => {
  const start = '2026-12-25T00:00:00+09:00';
  const end = '2027-01-07T23:59:59+09:00';
  const endMs = Date.parse(end);
  const after = Date.parse('2027-01-08T00:00:00+09:00');
  assert.equal(inWindow(start, end, Date.parse(start) - 1), false);
  assert.equal(inWindow(start, end, Date.parse(start)), true);
  assert.equal(inWindow(start, end, endMs), true);
  assert.equal(inWindow(start, end, endMs + 1), false);
  assert.equal(inWindow(start, end, after), false);
  assert.equal(after - endMs, 1000);
  assert.equal(includeAtBuild(end, endMs), true);
  assert.equal(includeAtBuild(end, after), false);
});

test('Amazonマンガ毎週末セール1月は開始ちょうどから終了ちょうどまで', () => {
  const start = '2027-01-01T00:00:00+09:00';
  const end = '2027-01-03T23:59:59+09:00';
  const endMs = Date.parse(end);
  const after = Date.parse('2027-01-04T00:00:00+09:00');
  assert.equal(inWindow(start, end, Date.parse(start) - 1), false);
  assert.equal(inWindow(start, end, Date.parse(start)), true);
  assert.equal(inWindow(start, end, endMs), true);
  assert.equal(inWindow(start, end, endMs + 1), false);
  assert.equal(inWindow(start, end, after), false);
  assert.equal(after - endMs, 1000);
  assert.equal(includeAtBuild(end, endMs), true);
  assert.equal(includeAtBuild(end, after), false);
});

test('Audibleスタンダード枠は終了ちょうどまで、プレミアム枠は2026-12-24以降出さない', () => {
  const standardStart = '2026-12-25T00:00:00+09:00';
  const standardEnd = '2027-01-04T23:59:59+09:00';
  const premiumStart = '2026-11-17T10:00:00+09:00';
  const premiumEnd = '2026-12-23T23:59:59+09:00';
  const afterPremium = Date.parse('2026-12-24T00:00:00+09:00');
  assert.equal(inWindow(standardStart, standardEnd, Date.parse(standardStart)), true);
  assert.equal(inWindow(standardStart, standardEnd, Date.parse(standardEnd)), true);
  assert.equal(inWindow(standardStart, standardEnd, Date.parse(standardEnd) + 1), false);
  assert.equal(inWindow(premiumStart, premiumEnd, Date.parse(premiumEnd)), true);
  assert.equal(inWindow(premiumStart, premiumEnd, afterPremium), false);
  assert.equal(includeAtBuild(premiumEnd, afterPremium), false);
});

test('タイムゾーンなしや Z は読まない', () => {
  assert.ok(Number.isNaN(parseCampaignInstant('2026-12-07T23:59:59Z')));
  assert.ok(Number.isNaN(parseCampaignInstant('2026-12-07T23:59:59')));
  assert.equal(inWindow(START, '2026-12-07T14:59:59Z', END_MS), false);
});

test('HTMLパスだけ Worker に通す', () => {
  assert.equal(isHtmlDocumentPath('/'), true);
  assert.equal(isHtmlDocumentPath('/coolerbox/yoryo-uchinori/'), true);
  assert.equal(isHtmlDocumentPath('/about/'), true);
  assert.equal(isHtmlDocumentPath('/styles.css'), false);
  assert.equal(isHtmlDocumentPath('/img/figures/a.png'), false);
  assert.equal(isHtmlDocumentPath('/sitemap.xml'), false);
  assert.equal(isHtmlDocumentPath('/favicon.svg'), false);
});

test('期間外の枠はブロックごと消え、期間内はそのまま', () => {
  const html = `<main>${block(START, END)}</main><p>keep</p>`;
  assert.equal(applyCampaignWindow(html, END_MS), html);
  const stripped = applyCampaignWindow(html, MIDNIGHT);
  assert.equal(stripped.includes('data-campaign'), false);
  assert.equal(stripped.includes('<!--campaign-->'), false);
  assert.equal(stripped.includes('<p>keep</p>'), true);
  const before = applyCampaignWindow(html, Date.parse(START) - 1);
  assert.equal(before.includes('data-campaign'), false);
});

test('散らした枠でも期限切れだけ消え、残った枠は残る', () => {
  const live = block('2020-01-01T00:00:00+09:00', '2099-12-31T23:59:59+09:00', 'live');
  const old = block('2020-01-01T00:00:00+09:00', '2020-01-02T00:00:00+09:00', 'old');
  const html = `<main>${old}<p>本文のあいだ</p>${live}</main>`;
  const next = applyCampaignWindow(html, END_MS);
  assert.equal(next.includes('data-campaign="old"'), false);
  assert.equal(next.includes('data-campaign="live"'), true);
  assert.equal(next.includes('<p>本文のあいだ</p>'), true);
  assert.equal(next.includes('tag=sunpou-22'), true);
  const gone = applyCampaignWindow(html, Date.parse('2100-01-01T00:00:00+09:00'));
  assert.equal(gone.includes('<!--campaign-->'), false);
  assert.equal(gone.includes('data-campaign'), false);
  assert.equal(gone.includes('<p>本文のあいだ</p>'), true);
});

test('片方だけ期間内ならその aside だけ残す', () => {
  const html =
    '<!--campaign-->' +
    '<style data-campaign-style>.x{}</style>' +
    block(START, END, 'live').replace('<!--campaign-->', '').replace('<!--/campaign-->', '').replace('<style data-campaign-style>.campaign[hidden]{display:none !important}</style>', '') +
    '<aside class="campaign" data-campaign="old" data-start="2020-01-01T00:00:00+09:00" data-end="2020-01-02T00:00:00+09:00" hidden>old</aside>' +
    '<script data-campaign-clock>void 0;</script>' +
    '<!--/campaign-->';
  const next = applyCampaignWindow(html, END_MS);
  assert.equal(next.includes('data-campaign="live"'), true);
  assert.equal(next.includes('data-campaign="old"'), false);
  assert.equal(next.includes('data-campaign-clock'), true);
  assert.equal(next.includes('data-campaign-style'), true);
});

function assetsReturning(body, contentType, extra = {}) {
  const headers = new Headers({ 'content-type': contentType, 'cache-control': extra.cache || 'public, max-age=0, must-revalidate' });
  if (extra.etag) headers.set('etag', extra.etag);
  const response = new Response(body, { status: extra.status || 200, headers });
  return {
    response,
    env: { ASSETS: { fetch: async () => response } },
  };
}

test('Worker は期限切れのキャンペーンを削り no-store にする', async () => {
  const html = `<main>${block('2020-01-01T00:00:00+09:00', '2020-01-02T00:00:00+09:00')}</main>`;
  const { env } = assetsReturning(html, 'text/html; charset=utf-8', { etag: '"abc"' });
  const res = await worker.fetch(new Request('https://sunpou.nexeed-lab.com/coolerbox/foo/'), env);
  const text = await res.text();
  assert.equal(text.includes('data-campaign'), false);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(res.headers.get('cdn-cache-control'), 'no-store');
  assert.equal(res.headers.get('etag'), null);
});

test('Worker は期間内の HTML を残し、キャンペーンがある間は no-store', async () => {
  // Worker は Date.now() を使う。Kindle 枠の END（2026-12-07）は実行日によって期限切れになる。
  const html = `<main>${block('2020-01-01T00:00:00+09:00', '2099-12-31T23:59:59+09:00')}</main>`;
  const { env } = assetsReturning(html, 'text/html; charset=utf-8');
  const res = await worker.fetch(new Request('https://sunpou.nexeed-lab.com/'), env);
  const text = await res.text();
  assert.equal(text.includes('data-campaign="sample"'), true);
  assert.equal(text.includes(' hidden'), true);
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('Worker は CSS を変換しない', async () => {
  const { response, env } = assetsReturning('body{color:red}', 'text/css', { cache: 'public, max-age=86400' });
  const res = await worker.fetch(new Request('https://sunpou.nexeed-lab.com/styles.css'), env);
  assert.equal(res, response);
  assert.equal(res.headers.get('cache-control'), 'public, max-age=86400');
});

test('キャンペーンの無い HTML はキャッシュヘッダを維持する', async () => {
  const { env } = assetsReturning('<main>no</main>', 'text/html', { etag: '"e"' });
  const res = await worker.fetch(new Request('https://sunpou.nexeed-lab.com/about/'), env);
  assert.equal(await res.text(), '<main>no</main>');
  assert.equal(res.headers.get('cache-control'), 'public, max-age=0, must-revalidate');
  assert.equal(res.headers.get('cdn-cache-control'), null);
  assert.equal(res.headers.get('etag'), '"e"');
});
