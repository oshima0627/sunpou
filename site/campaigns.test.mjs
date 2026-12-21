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
const DURING = Date.parse('2026-11-29T12:00:00+09:00');

const URLS = [
  'https://www.amazon.co.jp/kindle-dbs/hz/subscribe/ku/ref=abptr_tw_s_ajpk_jp_kuhve_BFCM26_11201207?tag=sunpou-22',
  'https://www.amazon.co.jp/amz-books/book-deals/?_encoding=UTF8&node=224494087051&tag=sunpou-22',
  'https://www.amazon.co.jp/amz-books/book-deals/?_encoding=UTF8&node=224493902051&tag=sunpou-22',
  'https://www.amazon.co.jp/b?node=203868063051&tag=sunpou-22',
];

test('本番データはKindle4件にAudibleとMusicとインプレスとダッシュエックスを足し、tagと条件を満たす', () => {
  const campaigns = loadCampaigns(raw, site.associateTag);
  assert.equal(campaigns.length, 5);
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
  const audible = campaigns.find((x) => x.id === 'audible-premium-2026');
  const music = campaigns.find((x) => x.id === 'music-unlimited-2026');
  const impress = campaigns.find((x) => x.id === 'impress-yearend-sale-2-2026');
  const dashx = campaigns.find((x) => x.id === 'shueisha-dashx-12th-2026');
  assert.equal(audible.endAt, '2026-12-23T23:59:59+09:00');
  assert.equal(music.endAt, '2027-01-11T23:59:59+09:00');
  assert.equal(impress.startAt, '2026-12-21T00:00:00+09:00');
  assert.equal(impress.endAt, '2026-12-27T23:59:59+09:00');
  assert.equal(deadlineNeedle(impress.endAt), '2026年12月27日（日）23:59');
  assert.equal(dashx.startAt, '2026-12-22T00:00:00+09:00');
  assert.equal(dashx.endAt, '2027-01-04T23:59:59+09:00');
  assert.equal(deadlineNeedle(dashx.endAt), '2027年1月4日（月）23:59');
  assert.equal(audible.items[0].href, 'https://www.amazon.co.jp/b/ref=adbl_JP_as_0068?ie=UTF8&node=5816607051&tag=sunpou-22');
  assert.equal(music.items[0].href, 'https://www.amazon.co.jp/music/unlimited/?tag=sunpou-22');
  assert.equal(impress.items[0].href, 'https://www.amazon.co.jp/b?node=223982038051&tag=sunpou-22');
  assert.equal(dashx.items[0].href, 'https://www.amazon.co.jp/b?node=224657415051&tag=sunpou-22');
  assert.equal(new URL(impress.items[0].href).searchParams.get('tag'), 'sunpou-22');
  assert.equal(new URL(dashx.items[0].href).searchParams.get('tag'), 'sunpou-22');
  assert.equal(impress.title, 'インプレスグループ年末年始大感謝祭 第2弾のご案内');
  assert.equal(dashx.title, '集英社ダッシュエックス文庫創刊12周年記念キャンペーンのご案内');
  assert.equal(impress.items[0].label, '対象タイトルが499円均一');
  assert.equal(dashx.items[0].label, '対象作品が最大70%OFF');
  assert.equal(impress.items[0].note.includes('対象は公式ページ掲載タイトルのみ'), true);
  assert.equal(dashx.items[0].note.includes('対象は公式ページ掲載タイトルのみ'), true);
  assert.equal(dashx.items[0].note.includes('割引率は2026年12月8日（火）時点のKindleストア価格が基準'), true);
  assert.equal(fragment.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(fragment.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(fragment.includes('誰でも'), false);
  assert.equal(fragment.includes('30日間無料体験とは併用できません'), true);
  assert.equal(fragment.includes('月額1,500円の自動更新'), true);
  assert.equal(fragment.includes('新規会員登録のみ'), true);
  assert.equal(fragment.includes('月額1,180円（プライム会員は月額1,080円、税込）の自動更新'), true);
  assert.equal(fragment.includes('Audible の期間限定のご案内'), true);
  assert.equal(fragment.includes('Amazon Music Unlimited の期間限定のご案内'), true);
  const device = fragment.slice(fragment.indexOf('203868063051'));
  const deviceItem = device.slice(0, device.indexOf('</li>') + 5);
  assert.equal(/[¥￥円]/.test(deviceItem), false);
  assert.equal((fragment.match(/2026年12月7日（月）23:59まで/g) || []).length >= 5, true);
  assert.equal(fragment.includes('data-campaign-clock'), true);
  assert.equal(fragment.includes('now<start||now>end'), true);
  assert.equal(fragment.includes('el.hidden=false'), true);
  assert.equal(fragment.includes('.campaign[hidden]{display:none !important}'), true);
});

test('キャンペーンごとに終わり、全部終わると枠ごと消える', () => {
  const campaigns = loadCampaigns(raw, site.associateTag);
  const during = renderCampaignFragment(campaigns, DURING);
  const dec8 = Date.parse('2026-12-08T00:00:00+09:00');
  const dec21 = Date.parse('2026-12-21T00:00:00+09:00');
  const dec22 = Date.parse('2026-12-22T00:00:00+09:00');
  const dec23 = Date.parse('2026-12-23T23:59:59+09:00');
  const dec24 = Date.parse('2026-12-24T00:00:00+09:00');
  const dec27 = Date.parse('2026-12-27T23:59:59+09:00');
  const dec28 = Date.parse('2026-12-28T00:00:00+09:00');
  const jan4 = Date.parse('2027-01-04T23:59:59+09:00');
  const jan5 = Date.parse('2027-01-05T00:00:00+09:00');
  const jan11 = Date.parse('2027-01-11T23:59:59+09:00');
  const jan12 = Date.parse('2027-01-12T00:00:00+09:00');

  assert.equal(inWindow(campaigns[0].startAt, campaigns[0].endAt, END_MS), true);
  const atKindleEnd = applyCampaignWindow(`<main>${during}</main>`, END_MS);
  assert.equal(atKindleEnd.includes('kindle-bfcm-2026'), true);
  assert.equal(atKindleEnd.includes('audible-premium-2026'), true);
  assert.equal(atKindleEnd.includes('music-unlimited-2026'), true);
  assert.equal(atKindleEnd.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(atKindleEnd.includes('shueisha-dashx-12th-2026'), false);

  const afterKindle = applyCampaignWindow(`<main>${during}</main>`, dec8);
  assert.equal(afterKindle.includes('kindle-bfcm-2026'), false);
  assert.equal(afterKindle.includes('最大80%OFF'), false);
  assert.equal(afterKindle.includes('audible-premium-2026'), true);
  assert.equal(afterKindle.includes('music-unlimited-2026'), true);
  assert.equal(afterKindle.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(afterKindle.includes('shueisha-dashx-12th-2026'), false);
  assert.equal(afterKindle.includes('<!--campaign-->'), true);
  const builtDec8 = renderCampaignFragment(campaigns, dec8);
  assert.equal(builtDec8.includes('kindle-bfcm-2026'), false);
  assert.equal(builtDec8.includes('audible-premium-2026'), true);
  assert.equal(builtDec8.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(builtDec8.includes('shueisha-dashx-12th-2026'), true);

  const atImpressStart = applyCampaignWindow(`<main>${during}</main>`, dec21);
  assert.equal(atImpressStart.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(atImpressStart.includes('shueisha-dashx-12th-2026'), false);
  assert.equal(atImpressStart.includes('tag=sunpou-22'), true);
  assert.equal(atImpressStart.includes('対象タイトルが499円均一'), true);

  const atDashxStart = applyCampaignWindow(`<main>${during}</main>`, dec22);
  assert.equal(atDashxStart.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(atDashxStart.includes('tag=sunpou-22'), true);
  assert.equal(atDashxStart.includes('対象作品が最大70%OFF'), true);
  assert.equal(atDashxStart.includes('割引率は2026年12月8日（火）時点のKindleストア価格が基準'), true);

  const atAudibleEnd = applyCampaignWindow(`<main>${during}</main>`, dec23);
  assert.equal(atAudibleEnd.includes('audible-premium-2026'), true);
  assert.equal(atAudibleEnd.includes('kindle-bfcm-2026'), false);
  assert.equal(atAudibleEnd.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(atAudibleEnd.includes('shueisha-dashx-12th-2026'), true);
  const afterAudible = applyCampaignWindow(`<main>${during}</main>`, dec24);
  assert.equal(afterAudible.includes('audible-premium-2026'), false);
  assert.equal(afterAudible.includes('30日間無料体験'), false);
  assert.equal(afterAudible.includes('music-unlimited-2026'), true);
  assert.equal(afterAudible.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(afterAudible.includes('shueisha-dashx-12th-2026'), true);
  const builtDec24 = renderCampaignFragment(campaigns, dec24);
  assert.equal(builtDec24.includes('audible-premium-2026'), false);
  assert.equal(builtDec24.includes('music-unlimited-2026'), true);
  assert.equal(builtDec24.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(builtDec24.includes('shueisha-dashx-12th-2026'), true);

  const atImpressEnd = applyCampaignWindow(`<main>${during}</main>`, dec27);
  assert.equal(atImpressEnd.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(atImpressEnd.includes('shueisha-dashx-12th-2026'), true);
  const afterImpress = applyCampaignWindow(`<main>${during}</main>`, dec28);
  assert.equal(afterImpress.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(afterImpress.includes('対象タイトルが499円均一'), false);
  assert.equal(afterImpress.includes('music-unlimited-2026'), true);
  assert.equal(afterImpress.includes('shueisha-dashx-12th-2026'), true);
  const builtDec28 = renderCampaignFragment(campaigns, dec28);
  assert.equal(builtDec28.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(builtDec28.includes('music-unlimited-2026'), true);
  assert.equal(builtDec28.includes('shueisha-dashx-12th-2026'), true);

  const atDashxEnd = applyCampaignWindow(`<main>${during}</main>`, jan4);
  assert.equal(atDashxEnd.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(atDashxEnd.includes('music-unlimited-2026'), true);
  const afterDashx = applyCampaignWindow(`<main>${during}</main>`, jan5);
  assert.equal(afterDashx.includes('shueisha-dashx-12th-2026'), false);
  assert.equal(afterDashx.includes('対象作品が最大70%OFF'), false);
  assert.equal(afterDashx.includes('music-unlimited-2026'), true);
  const builtJan5 = renderCampaignFragment(campaigns, jan5);
  assert.equal(builtJan5.includes('shueisha-dashx-12th-2026'), false);
  assert.equal(builtJan5.includes('music-unlimited-2026'), true);

  const atMusicEnd = applyCampaignWindow(`<main>${during}</main>`, jan11);
  assert.equal(atMusicEnd.includes('music-unlimited-2026'), true);
  assert.equal(atMusicEnd.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(atMusicEnd.includes('shueisha-dashx-12th-2026'), false);
  const afterAll = applyCampaignWindow(`<main>${during}</main>`, jan12);
  assert.equal(afterAll.includes('<!--campaign-->'), false);
  assert.equal(afterAll.includes('data-campaign'), false);
  assert.equal(afterAll.includes('data-campaign-style'), false);
  assert.equal(afterAll.includes('data-campaign-clock'), false);
  assert.equal(afterAll.includes('sunpou-22'), false);
  assert.equal(renderCampaignFragment(campaigns, jan12), '');
});

test('開始前のビルドには残るが、配信ではそのキャンペーンだけ出さない', () => {
  const campaigns = loadCampaigns(raw, site.associateTag);
  const before = Date.parse('2026-11-19T23:59:59+09:00');
  const fragment = renderCampaignFragment(campaigns, before);
  assert.equal(fragment.includes('kindle-bfcm-2026'), true);
  assert.equal(inWindow(campaigns[0].startAt, campaigns[0].endAt, before), false);
  const served = applyCampaignWindow(`<main>${fragment}</main>`, before);
  assert.equal(served.includes('kindle-bfcm-2026'), false);
  assert.equal(served.includes('audible-premium-2026'), true);
  assert.equal(fragment.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(served.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(fragment.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(served.includes('shueisha-dashx-12th-2026'), false);

  const impress = campaigns.find((x) => x.id === 'impress-yearend-sale-2-2026');
  const beforeImpress = Date.parse('2026-12-20T23:59:59+09:00');
  const impressFragment = renderCampaignFragment(campaigns, beforeImpress);
  assert.equal(impressFragment.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(inWindow(impress.startAt, impress.endAt, beforeImpress), false);
  const servedBeforeImpress = applyCampaignWindow(`<main>${impressFragment}</main>`, beforeImpress);
  assert.equal(servedBeforeImpress.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(servedBeforeImpress.includes('audible-premium-2026'), true);
  assert.equal(servedBeforeImpress.includes('music-unlimited-2026'), true);

  const dashx = campaigns.find((x) => x.id === 'shueisha-dashx-12th-2026');
  const beforeDashx = Date.parse('2026-12-21T23:59:59+09:00');
  const dashxFragment = renderCampaignFragment(campaigns, beforeDashx);
  assert.equal(dashxFragment.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(inWindow(dashx.startAt, dashx.endAt, beforeDashx), false);
  const servedBeforeDashx = applyCampaignWindow(`<main>${dashxFragment}</main>`, beforeDashx);
  assert.equal(servedBeforeDashx.includes('shueisha-dashx-12th-2026'), false);
  assert.equal(servedBeforeDashx.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(servedBeforeDashx.includes('audible-premium-2026'), true);
  assert.equal(servedBeforeDashx.includes('music-unlimited-2026'), true);
});

test('別タグや価格つき端末セールはビルドが落とす', () => {
  const badTag = structuredClone(raw);
  badTag.campaigns[0].items[0].href = URLS[0].replace('sunpou-22', 'other-22');
  assert.throws(() => loadCampaigns(badTag, site.associateTag), /tag/);
  const priced = structuredClone(raw);
  priced.campaigns[0].items[3].note = '2026年12月7日（月）23:59まで。6980円。';
  assert.throws(() => loadCampaigns(priced, site.associateTag), /価格/);
});
