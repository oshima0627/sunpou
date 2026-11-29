import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { applyCampaignWindow, inWindow } from './campaign-window.mjs';
import { deadlineNeedle, escHtml, loadCampaigns, renderCampaignFragment } from './campaigns.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/campaigns.json'), 'utf8'));
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/site.json'), 'utf8'));
const END = '2026-12-07T23:59:59+09:00';
const END_MS = Date.parse(END);
const MIDNIGHT = Date.parse('2026-12-08T00:00:00+09:00');
const DURING = Date.parse('2026-11-29T12:00:00+09:00');

const URLS = [
  'https://www.amazon.co.jp/kindle-dbs/hz/subscribe/ku/ref=abptr_tw_s_ajpk_jp_kuhve_BFCM26_11201207?tag=sunpou-22',
  'https://www.amazon.co.jp/amz-books/book-deals/?_encoding=UTF8&node=224494087051&tag=sunpou-22',
  'https://www.amazon.co.jp/amz-books/book-deals/?_encoding=UTF8&node=224493902051&tag=sunpou-22',
  'https://www.amazon.co.jp/b?node=203868063051&tag=sunpou-22',
];

test('本番データは4件・tag=sunpou-22・終了表記・価格の制約を満たす', () => {
  const campaigns = loadCampaigns(raw, site.associateTag);
  assert.equal(campaigns.length, 1);
  const c = campaigns[0];
  assert.equal(c.id, 'kindle-bfcm-2026');
  assert.equal(c.endAt, END);
  assert.equal(deadlineNeedle(c.endAt), '2026年12月7日（月）23:59');
  assert.equal(c.items.length, 4);
  assert.deepEqual(c.items.map((item) => item.href), URLS);
  const fragment = renderCampaignFragment(campaigns, DURING);
  for (const href of URLS) {
    assert.equal(fragment.includes(`href="${escHtml(href)}"`), true);
    assert.equal(new URL(href).searchParams.get('tag'), 'sunpou-22');
  }
  assert.equal(fragment.includes('rel="nofollow sponsored noopener noreferrer"'), true);
  assert.equal(fragment.includes('target="_blank"'), true);
  assert.equal(fragment.includes('hidden'), true);
  assert.equal(fragment.includes('class="campaign__badge">PR'), true);
  assert.equal(fragment.includes('最初の3か月99円'), true);
  assert.equal(fragment.includes('通常月額980円・自動更新'), true);
  assert.equal(fragment.includes('ログイン後の登録画面により異なり'), true);
  assert.equal(fragment.includes('最大80%OFF'), true);
  assert.equal(fragment.includes('50%ポイント還元'), true);
  assert.equal(fragment.includes('事前公開・セール会場'), true);
  assert.equal(fragment.includes('価格は変動するため'), true);
  assert.equal(fragment.includes('誰でも'), false);
  const device = fragment.slice(fragment.indexOf('203868063051'));
  const deviceItem = device.slice(0, device.indexOf('</li>') + 5);
  assert.equal(/[¥￥円]/.test(deviceItem), false);
  assert.equal((fragment.match(/2026年12月7日（月）23:59まで/g) || []).length >= 5, true);
  assert.equal(fragment.includes('data-campaign-clock'), true);
  assert.equal(fragment.includes('now<start||now>end'), true);
  assert.equal(fragment.includes('el.hidden=false'), true);
  assert.equal(fragment.includes('.campaign[hidden]{display:none !important}'), true);
});

test('終了直前は出し、2026-12-08 00:00:00 JST 以降のビルドは空', () => {
  const campaigns = loadCampaigns(raw, site.associateTag);
  const atEnd = renderCampaignFragment(campaigns, END_MS);
  assert.equal(atEnd.includes('data-campaign="kindle-bfcm-2026"'), true);
  assert.equal(inWindow(campaigns[0].startAt, campaigns[0].endAt, END_MS), true);
  const after = renderCampaignFragment(campaigns, MIDNIGHT);
  assert.equal(after, '');
  assert.equal(inWindow(campaigns[0].startAt, campaigns[0].endAt, MIDNIGHT), false);
  const stripped = applyCampaignWindow(`<main>${atEnd}</main>`, MIDNIGHT);
  assert.equal(stripped.includes('kindle'), false);
  assert.equal(stripped.includes('99円'), false);
  assert.equal(stripped.includes('sunpou-22'), false);
});

test('開始前のビルドには残るが、配信とクライアント判定では出さない', () => {
  const campaigns = loadCampaigns(raw, site.associateTag);
  const before = Date.parse('2026-11-19T23:59:59+09:00');
  const fragment = renderCampaignFragment(campaigns, before);
  assert.equal(fragment.includes('kindle-bfcm-2026'), true);
  assert.equal(inWindow(campaigns[0].startAt, campaigns[0].endAt, before), false);
  const served = applyCampaignWindow(`<main>${fragment}</main>`, before);
  assert.equal(served.includes('data-campaign'), false);
});

test('別タグや価格つき端末セールはビルドが落とす', () => {
  const badTag = structuredClone(raw);
  badTag.campaigns[0].items[0].href = URLS[0].replace('sunpou-22', 'other-22');
  assert.throws(() => loadCampaigns(badTag, site.associateTag), /tag/);
  const priced = structuredClone(raw);
  priced.campaigns[0].items[3].note = '2026年12月7日（月）23:59まで。6980円。';
  assert.throws(() => loadCampaigns(priced, site.associateTag), /価格/);
});
