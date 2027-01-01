import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { applyCampaignWindow, inWindow } from './campaign-window.mjs';
import {
  deadlineNeedle,
  escHtml,
  loadCampaigns,
  mentionsDeadline,
  placeArticleCampaigns,
  placeHomeCampaigns,
  renderCampaignFragment,
  resolveHighlight,
  shortUntil,
} from './campaigns.mjs';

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

test('本番データはKindle4件にAudibleとMusicとインプレスとダッシュエックスとカドカワとAudibleスタンダードと講談社とマンガ週末とBOMBを足し、tagと条件を満たす', () => {
  const campaigns = loadCampaigns(raw, site.associateTag);
  assert.equal(campaigns.length, 11);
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
  assert.equal(fragment.includes('class="campaign__cta"'), true);
  assert.equal(fragment.includes('キャンペーンを見る →'), true);
  assert.equal(fragment.includes('3か月 月額99円（500円分ギフト付き）'), true);
  assert.equal(fragment.includes('3か月 月額99円＋500円分'), false);
  assert.equal(fragment.includes('最初の3か月 0円'), true);
  assert.equal(fragment.includes('対象 499円均一'), true);
  assert.equal(fragment.includes('対象 199円均一'), true);
  assert.equal(fragment.includes('最大70%OFF'), true);
  assert.equal(fragment.includes('12/23まで'), true);
  assert.equal(fragment.includes('data-campaign-end="2026-12-23T23:59:59+09:00"'), true);
  assert.equal(fragment.includes('最初の3か月99円'), true);
  assert.equal(fragment.includes('通常月額980円・自動更新'), true);
  assert.equal(fragment.includes('ログイン後の登録画面により異なり'), true);
  assert.equal(fragment.includes('最大80%OFF'), true);
  assert.equal(fragment.includes('50%ポイント還元'), true);
  assert.equal(fragment.includes('事前公開・セール会場'), true);
  assert.equal(fragment.includes('価格は変動するため'), true);
  assert.equal(fragment.includes('誰でも'), false);
  const audible = campaigns.find((x) => x.id === 'audible-premium-2026');
  assert.equal(audible.highlight, '3か月 月額99円（500円分ギフト付き）');
  assert.equal(audible.highlight.includes('＋'), false);
  const music = campaigns.find((x) => x.id === 'music-unlimited-2026');
  const impress = campaigns.find((x) => x.id === 'impress-yearend-sale-2-2026');
  const dashx = campaigns.find((x) => x.id === 'shueisha-dashx-12th-2026');
  const kadokawa = campaigns.find((x) => x.id === 'kadokawa-newyear-2027-1');
  const standard = campaigns.find((x) => x.id === 'audible-standard-2026');
  assert.equal(audible.endAt, '2026-12-23T23:59:59+09:00');
  assert.equal(music.endAt, '2027-01-11T23:59:59+09:00');
  assert.equal(music.highlight, '最初の3か月 0円');
  assert.equal(impress.highlight, '対象 499円均一');
  assert.equal(dashx.highlight, '最大70%OFF');
  assert.equal(shortUntil(audible.endAt), '12/23まで');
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
  assert.equal(kadokawa.startAt, '2026-12-25T00:00:00+09:00');
  assert.equal(kadokawa.endAt, '2027-01-07T23:59:59+09:00');
  assert.equal(deadlineNeedle(kadokawa.endAt), '2027年1月7日（木）23:59');
  assert.equal(kadokawa.highlight, '最大80％割引');
  assert.equal(kadokawa.ctaLabel, 'キャンペーンを見る →');
  assert.equal(kadokawa.title, 'カドカワ祭ニューイヤー2027第1弾のご案内');
  assert.equal(kadokawa.items[0].href, 'https://www.amazon.co.jp/b?node=223981656051&tag=sunpou-22');
  assert.equal(new URL(kadokawa.items[0].href).searchParams.get('tag'), 'sunpou-22');
  assert.equal(kadokawa.items[0].note.includes('対象は公式ページ掲載タイトルのみ'), true);
  assert.equal(kadokawa.items[0].note.includes('割引率は2026年12月11日（金）時点のKindleストア価格が基準'), true);
  assert.equal(fragment.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(fragment.includes('最大80％割引'), true);
  assert.equal(standard.startAt, '2026-12-25T00:00:00+09:00');
  assert.equal(standard.endAt, '2027-01-04T23:59:59+09:00');
  assert.equal(standard.until, '1/4まで');
  assert.equal(standard.highlight, 'スタンダード 4か月月額99円');
  assert.equal(standard.ctaLabel, 'キャンペーンを見る →');
  assert.equal(standard.items[0].label, 'Audible スタンダードプラン 4か月月額99円（毎月1冊）');
  assert.equal(standard.items[0].href, 'https://www.amazon.co.jp/b/ref=adbl_JP_as_0068?ie=UTF8&node=5816607051&tag=sunpou-22');
  assert.equal(standard.items[0].note, '1/4まで。毎月1冊のみ聴けるスタンダードプラン。※適用条件あり。詳細は公式ページで確認してください。');
  assert.equal(standard.until.includes('2027'), false);
  assert.equal(standard.until.includes('23:59'), false);
  assert.equal(standard.items[0].note.includes('2027'), false);
  assert.equal(standard.items[0].note.includes('23:59'), false);
  assert.equal(standard.items[0].note.includes('新規'), false);
  assert.equal(standard.items[0].note.includes('自動更新'), false);
  assert.equal(shortUntil(standard.endAt), '1/4まで');
  assert.equal(mentionsDeadline(standard.until, standard.endAt), true);
  assert.equal(mentionsDeadline(standard.items[0].note, standard.endAt), true);
  assert.equal(fragment.includes('audible-standard-2026'), true);
  assert.equal(fragment.includes('スタンダード 4か月月額99円'), true);
  assert.equal(fragment.includes('1/4まで'), true);
  const impress3 = campaigns.find((x) => x.id === 'impress-yearend-sale-3-2026');
  assert.equal(impress3.startAt, '2026-12-28T00:00:00+09:00');
  assert.equal(impress3.endAt, '2027-01-03T23:59:59+09:00');
  assert.equal(deadlineNeedle(impress3.endAt), '2027年1月3日（日）23:59');
  assert.equal(impress3.badge, 'PR');
  assert.equal(impress3.kicker, '期間限定');
  assert.equal(impress3.highlight, '対象 199円均一');
  assert.equal(impress3.ctaLabel, 'キャンペーンを見る →');
  assert.equal(impress3.title, 'インプレスグループ年末年始大感謝祭 第3弾のご案内');
  assert.equal(impress3.until, '2027年1月3日（日）23:59まで');
  assert.equal(impress3.items[0].label, '対象タイトルが199円均一');
  assert.equal(impress3.items[0].href, 'https://www.amazon.co.jp/b?node=223982039051&tag=sunpou-22');
  assert.equal(new URL(impress3.items[0].href).searchParams.get('tag'), 'sunpou-22');
  assert.equal(impress3.items[0].note, '2027年1月3日（日）23:59まで。対象は公式ページ掲載タイトルのみ。割引率は2026年12月14日（月）時点のKindleストア価格が基準。');
  assert.equal(shortUntil(impress3.endAt), '1/3まで');
  assert.equal(fragment.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(fragment.includes('インプレスグループ年末年始大感謝祭 第3弾のご案内'), true);
  assert.equal(fragment.includes('対象タイトルが199円均一'), true);
  assert.equal(fragment.includes('割引率は2026年12月14日（月）時点のKindleストア価格が基準'), true);
  const kodansha = campaigns.find((x) => x.id === 'kodansha-newyear-111-2027');
  const manga = campaigns.find((x) => x.id === 'amazon-manga-weekend-2027-01-01');
  assert.equal(kodansha.startAt, '2027-01-01T00:00:00+09:00');
  assert.equal(kodansha.endAt, '2027-01-14T23:59:59+09:00');
  assert.equal(deadlineNeedle(kodansha.endAt), '2027年1月14日（木）23:59');
  assert.equal(kodansha.badge, 'PR');
  assert.equal(kodansha.kicker, '期間限定');
  assert.equal(kodansha.highlight, '対象 111円均一');
  assert.equal(kodansha.ctaLabel, 'キャンペーンを見る →');
  assert.equal(kodansha.title, '講談社 冬のビッグセール 新春初売り111円セールのご案内');
  assert.equal(kodansha.until, '2027年1月14日（木）23:59まで');
  assert.equal(kodansha.items[0].label, 'Kindle本 対象タイトルが111円均一');
  assert.equal(kodansha.items[0].href, 'https://www.amazon.co.jp/b?node=223601897051&tag=sunpou-22');
  assert.equal(new URL(kodansha.items[0].href).searchParams.get('tag'), 'sunpou-22');
  assert.equal(kodansha.items[0].note, '2027年1月14日（木）23:59まで。対象は公式ページ掲載タイトルのみ。割引率は2026年12月18日（金）時点のKindleストア価格が基準。');
  assert.equal(shortUntil(kodansha.endAt), '1/14まで');
  assert.equal(manga.startAt, '2027-01-01T00:00:00+09:00');
  assert.equal(manga.endAt, '2027-01-03T23:59:59+09:00');
  assert.equal(deadlineNeedle(manga.endAt), '2027年1月3日（日）23:59');
  assert.equal(manga.badge, 'PR');
  assert.equal(manga.kicker, '期間限定');
  assert.equal(manga.highlight, '秋田書店 50%ポイント還元ほか');
  assert.equal(manga.ctaLabel, 'キャンペーンを見る →');
  assert.equal(manga.title, 'Amazonマンガ毎週末セール1月のご案内');
  assert.equal(manga.until, '2027年1月3日（日）23:59まで');
  assert.equal(manga.items[0].label, '対象Kindleマンガ ポイント還元（秋田書店50%還元ほか）');
  assert.equal(manga.items[0].href, 'https://www.amazon.co.jp/amz-books/book-deals/?_encoding=UTF8&node=220210079051&navNode=220210079051&tag=sunpou-22');
  assert.equal(new URL(manga.items[0].href).searchParams.get('tag'), 'sunpou-22');
  assert.equal(manga.items[0].note, '2027年1月3日（日）23:59まで。対象は公式ページ記載のタイトルのみ。付与ポイントは期間限定ポイント（付与月の翌月末まで有効）。');
  assert.equal(shortUntil(manga.endAt), '1/3まで');
  assert.equal(fragment.includes('kodansha-newyear-111-2027'), true);
  assert.equal(fragment.includes('amazon-manga-weekend-2027-01-01'), true);
  assert.equal(fragment.includes('対象 111円均一'), true);
  assert.equal(fragment.includes('秋田書店 50%ポイント還元ほか'), true);
  const bomb = campaigns.find((x) => x.id === 'bomb-digital-photobook-2026');
  assert.equal(bomb.startAt, '2026-12-25T00:00:00+09:00');
  assert.equal(bomb.endAt, '2027-01-07T23:59:59+09:00');
  assert.equal(deadlineNeedle(bomb.endAt), '2027年1月7日（木）23:59');
  assert.equal(bomb.badge, 'PR');
  assert.equal(bomb.kicker, '期間限定');
  assert.equal(bomb.highlight, '対象タイトルがセール中');
  assert.equal(bomb.ctaLabel, 'キャンペーンを見る →');
  assert.equal(bomb.title, 'BOMBデジタル写真集セールのご案内');
  assert.equal(bomb.until, '2027年1月7日（木）23:59まで');
  assert.equal(bomb.items[0].label, 'Kindle本 BOMBデジタル写真集 対象セール');
  assert.equal(bomb.items[0].href, 'https://www.amazon.co.jp/b?node=224973203051&tag=sunpou-22');
  assert.equal(new URL(bomb.items[0].href).searchParams.get('tag'), 'sunpou-22');
  assert.equal(bomb.items[0].note, '2027年1月7日（木）23:59まで。対象は公式ページ記載のタイトルのみ。割引率は2026年12月11日（金）時点のKindleストア価格が基準。');
  assert.equal(bomb.items[0].noPrice, true);
  assert.equal(/[¥￥円]/.test(`${bomb.highlight}\n${bomb.items[0].label}\n${bomb.items[0].note}`), false);
  assert.equal(/\d+\s*[%％]/.test(`${bomb.highlight}\n${bomb.items[0].label}\n${bomb.items[0].note}`), false);
  assert.equal(shortUntil(bomb.endAt), '1/7まで');
  assert.equal(fragment.includes('bomb-digital-photobook-2026'), true);
  assert.equal(fragment.includes('BOMBデジタル写真集セールのご案内'), true);
  assert.equal(fragment.includes('対象タイトルがセール中'), true);
  assert.equal(fragment.includes('Kindle本 BOMBデジタル写真集 対象セール'), true);
  assert.equal(fragment.includes('高崎かなみ'), false);
  assert.equal(fragment.includes('<img'), false);
  const liveDec25 = renderCampaignFragment(campaigns, Date.parse('2026-12-25T12:00:00+09:00'));
  assert.equal(liveDec25.includes('audible-premium-2026'), false);
  assert.equal(liveDec25.includes('3か月 月額99円（500円分ギフト付き）'), false);
  assert.equal(liveDec25.includes('music-unlimited-2026'), true);
  assert.equal(liveDec25.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(liveDec25.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(liveDec25.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(liveDec25.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(liveDec25.includes('audible-standard-2026'), true);
  assert.equal(liveDec25.includes('kodansha-newyear-111-2027'), true);
  assert.equal(liveDec25.includes('amazon-manga-weekend-2027-01-01'), true);
  assert.equal(liveDec25.includes('bomb-digital-photobook-2026'), true);
  assert.equal((liveDec25.match(/data-campaign="/g) || []).length, 9);
  const liveDec28 = renderCampaignFragment(campaigns, Date.parse('2026-12-28T12:00:00+09:00'));
  assert.equal(liveDec28.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(liveDec28.includes('対象タイトルが499円均一'), false);
  assert.equal(liveDec28.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(liveDec28.includes('music-unlimited-2026'), true);
  assert.equal(liveDec28.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(liveDec28.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(liveDec28.includes('audible-standard-2026'), true);
  assert.equal(liveDec28.includes('kodansha-newyear-111-2027'), true);
  assert.equal(liveDec28.includes('amazon-manga-weekend-2027-01-01'), true);
  assert.equal(liveDec28.includes('bomb-digital-photobook-2026'), true);
  assert.equal(liveDec28.includes('audible-premium-2026'), false);
  assert.equal((liveDec28.match(/data-campaign="/g) || []).length, 8);
  const liveJan1 = renderCampaignFragment(campaigns, Date.parse('2027-01-01T12:00:00+09:00'));
  assert.equal(liveJan1.includes('music-unlimited-2026'), true);
  assert.equal(liveJan1.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(liveJan1.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(liveJan1.includes('audible-standard-2026'), true);
  assert.equal(liveJan1.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(liveJan1.includes('kodansha-newyear-111-2027'), true);
  assert.equal(liveJan1.includes('amazon-manga-weekend-2027-01-01'), true);
  assert.equal(liveJan1.includes('bomb-digital-photobook-2026'), true);
  assert.equal((liveJan1.match(/data-campaign="/g) || []).length, 8);
  const liveJan2 = renderCampaignFragment(campaigns, Date.parse('2027-01-02T12:00:00+09:00'));
  assert.equal(liveJan2.includes('bomb-digital-photobook-2026'), true);
  assert.equal(liveJan2.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(liveJan2.includes('amazon-manga-weekend-2027-01-01'), true);
  assert.equal((liveJan2.match(/data-campaign="/g) || []).length, 8);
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
  assert.equal((fragment.match(/2026年12月7日（月）23:59まで/g) || []).length >= 4, true);
  assert.equal(fragment.includes('campaign__until-full'), false);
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
  const dec25 = Date.parse('2026-12-25T00:00:00+09:00');
  const jan1start = Date.parse('2027-01-01T00:00:00+09:00');
  const jan3 = Date.parse('2027-01-03T23:59:59+09:00');
  const jan4start = Date.parse('2027-01-04T00:00:00+09:00');
  const jan4 = Date.parse('2027-01-04T23:59:59+09:00');
  const jan5 = Date.parse('2027-01-05T00:00:00+09:00');
  const jan7 = Date.parse('2027-01-07T23:59:59+09:00');
  const jan8 = Date.parse('2027-01-08T00:00:00+09:00');
  const jan11 = Date.parse('2027-01-11T23:59:59+09:00');
  const jan12 = Date.parse('2027-01-12T00:00:00+09:00');
  const jan14 = Date.parse('2027-01-14T23:59:59+09:00');
  const jan15 = Date.parse('2027-01-15T00:00:00+09:00');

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
  assert.equal(builtDec24.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(builtDec24.includes('audible-standard-2026'), true);

  const atKadokawaStart = applyCampaignWindow(`<main>${during}</main>`, dec25);
  assert.equal(atKadokawaStart.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(atKadokawaStart.includes('audible-standard-2026'), true);
  assert.equal(atKadokawaStart.includes('bomb-digital-photobook-2026'), true);
  assert.equal(atKadokawaStart.includes('対象タイトルがセール中'), true);
  assert.equal(atKadokawaStart.includes('audible-premium-2026'), false);
  assert.equal(atKadokawaStart.includes('music-unlimited-2026'), true);
  assert.equal(atKadokawaStart.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(atKadokawaStart.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(atKadokawaStart.includes('最大80％割引'), true);
  assert.equal(atKadokawaStart.includes('スタンダード 4か月月額99円'), true);
  assert.equal((atKadokawaStart.match(/data-campaign="/g) || []).length, 6);

  const atImpressEnd = applyCampaignWindow(`<main>${during}</main>`, dec27);
  assert.equal(atImpressEnd.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(atImpressEnd.includes('shueisha-dashx-12th-2026'), true);
  const afterImpress = applyCampaignWindow(`<main>${during}</main>`, dec28);
  assert.equal(afterImpress.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(afterImpress.includes('対象タイトルが499円均一'), false);
  assert.equal(afterImpress.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(afterImpress.includes('対象タイトルが199円均一'), true);
  assert.equal(afterImpress.includes('music-unlimited-2026'), true);
  assert.equal(afterImpress.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(afterImpress.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(afterImpress.includes('audible-standard-2026'), true);
  assert.equal(afterImpress.includes('bomb-digital-photobook-2026'), true);
  assert.equal((afterImpress.match(/data-campaign="/g) || []).length, 6);
  const builtDec28 = renderCampaignFragment(campaigns, dec28);
  assert.equal(builtDec28.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(builtDec28.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(builtDec28.includes('music-unlimited-2026'), true);
  assert.equal(builtDec28.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(builtDec28.includes('kodansha-newyear-111-2027'), true);
  assert.equal(builtDec28.includes('amazon-manga-weekend-2027-01-01'), true);
  assert.equal(builtDec28.includes('bomb-digital-photobook-2026'), true);
  assert.equal((builtDec28.match(/data-campaign="/g) || []).length, 8);

  const beforeJan1 = applyCampaignWindow(`<main>${during}</main>`, Date.parse('2026-12-31T23:59:59+09:00'));
  assert.equal(beforeJan1.includes('kodansha-newyear-111-2027'), false);
  assert.equal(beforeJan1.includes('amazon-manga-weekend-2027-01-01'), false);
  assert.equal(beforeJan1.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(beforeJan1.includes('bomb-digital-photobook-2026'), true);
  assert.equal((beforeJan1.match(/data-campaign="/g) || []).length, 6);

  const atJan1 = applyCampaignWindow(`<main>${during}</main>`, jan1start);
  assert.equal(atJan1.includes('kodansha-newyear-111-2027'), true);
  assert.equal(atJan1.includes('amazon-manga-weekend-2027-01-01'), true);
  assert.equal(atJan1.includes('bomb-digital-photobook-2026'), true);
  assert.equal(atJan1.includes('対象 111円均一'), true);
  assert.equal(atJan1.includes('秋田書店 50%ポイント還元ほか'), true);
  assert.equal(atJan1.includes('対象タイトルがセール中'), true);
  assert.equal(atJan1.includes('music-unlimited-2026'), true);
  assert.equal(atJan1.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(atJan1.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(atJan1.includes('audible-standard-2026'), true);
  assert.equal(atJan1.includes('impress-yearend-sale-3-2026'), true);
  assert.equal((atJan1.match(/data-campaign="/g) || []).length, 8);
  const atJan2 = applyCampaignWindow(`<main>${during}</main>`, Date.parse('2027-01-02T12:00:00+09:00'));
  assert.equal(atJan2.includes('bomb-digital-photobook-2026'), true);
  assert.equal(atJan2.includes('kodansha-newyear-111-2027'), true);
  assert.equal(atJan2.includes('amazon-manga-weekend-2027-01-01'), true);
  assert.equal((atJan2.match(/data-campaign="/g) || []).length, 8);

  const atImpress3End = applyCampaignWindow(`<main>${during}</main>`, jan3);
  assert.equal(atImpress3End.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(atImpress3End.includes('対象 199円均一'), true);
  assert.equal(atImpress3End.includes('amazon-manga-weekend-2027-01-01'), true);
  const afterImpress3 = applyCampaignWindow(`<main>${during}</main>`, jan4start);
  assert.equal(afterImpress3.includes('impress-yearend-sale-3-2026'), false);
  assert.equal(afterImpress3.includes('対象タイトルが199円均一'), false);
  assert.equal(afterImpress3.includes('amazon-manga-weekend-2027-01-01'), false);
  assert.equal(afterImpress3.includes('対象Kindleマンガ ポイント還元（秋田書店50%還元ほか）'), false);
  assert.equal(afterImpress3.includes('music-unlimited-2026'), true);
  assert.equal(afterImpress3.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(afterImpress3.includes('kodansha-newyear-111-2027'), true);
  const builtJan4 = renderCampaignFragment(campaigns, jan4start);
  assert.equal(builtJan4.includes('impress-yearend-sale-3-2026'), false);
  assert.equal(builtJan4.includes('amazon-manga-weekend-2027-01-01'), false);
  assert.equal(builtJan4.includes('music-unlimited-2026'), true);
  assert.equal(builtJan4.includes('kodansha-newyear-111-2027'), true);

  const atDashxEnd = applyCampaignWindow(`<main>${during}</main>`, jan4);
  assert.equal(atDashxEnd.includes('shueisha-dashx-12th-2026'), true);
  assert.equal(atDashxEnd.includes('audible-standard-2026'), true);
  assert.equal(atDashxEnd.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(atDashxEnd.includes('music-unlimited-2026'), true);
  const afterDashx = applyCampaignWindow(`<main>${during}</main>`, jan5);
  assert.equal(afterDashx.includes('shueisha-dashx-12th-2026'), false);
  assert.equal(afterDashx.includes('対象作品が最大70%OFF'), false);
  assert.equal(afterDashx.includes('audible-standard-2026'), false);
  assert.equal(afterDashx.includes('スタンダード 4か月月額99円'), false);
  assert.equal(afterDashx.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(afterDashx.includes('music-unlimited-2026'), true);
  const builtJan5 = renderCampaignFragment(campaigns, jan5);
  assert.equal(builtJan5.includes('shueisha-dashx-12th-2026'), false);
  assert.equal(builtJan5.includes('audible-standard-2026'), false);
  assert.equal(builtJan5.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(builtJan5.includes('music-unlimited-2026'), true);
  assert.equal(builtJan5.includes('kodansha-newyear-111-2027'), true);
  assert.equal(builtJan5.includes('amazon-manga-weekend-2027-01-01'), false);

  const atKadokawaEnd = applyCampaignWindow(`<main>${during}</main>`, jan7);
  assert.equal(atKadokawaEnd.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(atKadokawaEnd.includes('bomb-digital-photobook-2026'), true);
  assert.equal(atKadokawaEnd.includes('music-unlimited-2026'), true);
  const afterKadokawa = applyCampaignWindow(`<main>${during}</main>`, jan8);
  assert.equal(afterKadokawa.includes('kadokawa-newyear-2027-1'), false);
  assert.equal(afterKadokawa.includes('bomb-digital-photobook-2026'), false);
  assert.equal(afterKadokawa.includes('対象タイトルがセール中'), false);
  assert.equal(afterKadokawa.includes('最大80％割引'), false);
  assert.equal(afterKadokawa.includes('music-unlimited-2026'), true);
  assert.equal(afterKadokawa.includes('kodansha-newyear-111-2027'), true);
  const builtJan8 = renderCampaignFragment(campaigns, jan8);
  assert.equal(builtJan8.includes('kadokawa-newyear-2027-1'), false);
  assert.equal(builtJan8.includes('bomb-digital-photobook-2026'), false);
  assert.equal(builtJan8.includes('music-unlimited-2026'), true);
  assert.equal(builtJan8.includes('kodansha-newyear-111-2027'), true);

  const atMusicEnd = applyCampaignWindow(`<main>${during}</main>`, jan11);
  assert.equal(atMusicEnd.includes('music-unlimited-2026'), true);
  assert.equal(atMusicEnd.includes('kodansha-newyear-111-2027'), true);
  assert.equal(atMusicEnd.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(atMusicEnd.includes('impress-yearend-sale-3-2026'), false);
  assert.equal(atMusicEnd.includes('amazon-manga-weekend-2027-01-01'), false);
  assert.equal(atMusicEnd.includes('shueisha-dashx-12th-2026'), false);
  assert.equal(atMusicEnd.includes('kadokawa-newyear-2027-1'), false);
  assert.equal(atMusicEnd.includes('bomb-digital-photobook-2026'), false);
  assert.equal(atMusicEnd.includes('audible-standard-2026'), false);
  assert.equal(atMusicEnd.includes('audible-premium-2026'), false);
  const afterMusic = applyCampaignWindow(`<main>${during}</main>`, jan12);
  assert.equal(afterMusic.includes('music-unlimited-2026'), false);
  assert.equal(afterMusic.includes('kodansha-newyear-111-2027'), true);
  assert.equal(afterMusic.includes('対象 111円均一'), true);
  const builtJan12 = renderCampaignFragment(campaigns, jan12);
  assert.equal(builtJan12.includes('music-unlimited-2026'), false);
  assert.equal(builtJan12.includes('kodansha-newyear-111-2027'), true);
  const atKodanshaEnd = applyCampaignWindow(`<main>${during}</main>`, jan14);
  assert.equal(atKodanshaEnd.includes('kodansha-newyear-111-2027'), true);
  const afterAll = applyCampaignWindow(`<main>${during}</main>`, jan15);
  assert.equal(afterAll.includes('<!--campaign-->'), false);
  assert.equal(afterAll.includes('data-campaign'), false);
  assert.equal(afterAll.includes('data-campaign-style'), false);
  assert.equal(afterAll.includes('data-campaign-clock'), false);
  assert.equal(afterAll.includes('sunpou-22'), false);
  assert.equal(renderCampaignFragment(campaigns, jan15), '');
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

  const kadokawa = campaigns.find((x) => x.id === 'kadokawa-newyear-2027-1');
  const beforeKadokawa = Date.parse('2026-12-24T23:59:59+09:00');
  const kadokawaFragment = renderCampaignFragment(campaigns, beforeKadokawa);
  assert.equal(kadokawaFragment.includes('kadokawa-newyear-2027-1'), true);
  assert.equal(kadokawaFragment.includes('audible-standard-2026'), true);
  assert.equal(inWindow(kadokawa.startAt, kadokawa.endAt, beforeKadokawa), false);
  const servedBeforeKadokawa = applyCampaignWindow(`<main>${kadokawaFragment}</main>`, beforeKadokawa);
  assert.equal(servedBeforeKadokawa.includes('kadokawa-newyear-2027-1'), false);
  assert.equal(servedBeforeKadokawa.includes('audible-standard-2026'), false);
  assert.equal(servedBeforeKadokawa.includes('bomb-digital-photobook-2026'), false);
  assert.equal(servedBeforeKadokawa.includes('audible-premium-2026'), false);
  assert.equal(servedBeforeKadokawa.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(servedBeforeKadokawa.includes('music-unlimited-2026'), true);
  assert.equal(servedBeforeKadokawa.includes('impress-yearend-sale-3-2026'), false);
  assert.equal(kadokawaFragment.includes('bomb-digital-photobook-2026'), true);
  const bomb = campaigns.find((x) => x.id === 'bomb-digital-photobook-2026');
  assert.equal(inWindow(bomb.startAt, bomb.endAt, beforeKadokawa), false);

  const impress3 = campaigns.find((x) => x.id === 'impress-yearend-sale-3-2026');
  const beforeImpress3 = Date.parse('2026-12-27T23:59:59+09:00');
  const impress3Fragment = renderCampaignFragment(campaigns, beforeImpress3);
  assert.equal(impress3Fragment.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(impress3Fragment.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(inWindow(impress3.startAt, impress3.endAt, beforeImpress3), false);
  const servedBeforeImpress3 = applyCampaignWindow(`<main>${impress3Fragment}</main>`, beforeImpress3);
  assert.equal(servedBeforeImpress3.includes('impress-yearend-sale-3-2026'), false);
  assert.equal(servedBeforeImpress3.includes('impress-yearend-sale-2-2026'), true);
  assert.equal(servedBeforeImpress3.includes('music-unlimited-2026'), true);

  const kodansha = campaigns.find((x) => x.id === 'kodansha-newyear-111-2027');
  const manga = campaigns.find((x) => x.id === 'amazon-manga-weekend-2027-01-01');
  const beforeJan1 = Date.parse('2026-12-31T23:59:59+09:00');
  const jan1Fragment = renderCampaignFragment(campaigns, beforeJan1);
  assert.equal(jan1Fragment.includes('kodansha-newyear-111-2027'), true);
  assert.equal(jan1Fragment.includes('amazon-manga-weekend-2027-01-01'), true);
  assert.equal(inWindow(kodansha.startAt, kodansha.endAt, beforeJan1), false);
  assert.equal(inWindow(manga.startAt, manga.endAt, beforeJan1), false);
  const servedBeforeJan1 = applyCampaignWindow(`<main>${jan1Fragment}</main>`, beforeJan1);
  assert.equal(servedBeforeJan1.includes('kodansha-newyear-111-2027'), false);
  assert.equal(servedBeforeJan1.includes('amazon-manga-weekend-2027-01-01'), false);
  assert.equal(servedBeforeJan1.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(servedBeforeJan1.includes('music-unlimited-2026'), true);
});

test('別タグや価格つき端末セールはビルドが落とす', () => {
  const badTag = structuredClone(raw);
  badTag.campaigns[0].items[0].href = URLS[0].replace('sunpou-22', 'other-22');
  assert.throws(() => loadCampaigns(badTag, site.associateTag), /tag/);
  const priced = structuredClone(raw);
  priced.campaigns[0].items[3].note = '2026年12月7日（月）23:59まで。6980円。';
  assert.throws(() => loadCampaigns(priced, site.associateTag), /価格/);
  const bombPriced = structuredClone(raw);
  const bomb = bombPriced.campaigns.find((x) => x.id === 'bomb-digital-photobook-2026');
  bomb.items[0].note = '2027年1月7日（木）23:59まで。50%OFF。';
  assert.throws(() => loadCampaigns(bombPriced, site.associateTag), /価格/);
});

test('highlight が無いときは label と title に落ち、誰でもは落とす', () => {
  const campaigns = loadCampaigns(raw, site.associateTag);
  const audible = campaigns.find((x) => x.id === 'audible-premium-2026');
  assert.equal(resolveHighlight({ ...audible, highlight: '' }, audible.items[0]), audible.items[0].label);
  assert.equal(resolveHighlight({ ...audible, highlight: '', items: [], title: audible.title }, null), audible.title);
  assert.equal(audible.items[0].label.includes('（500円分のギフトカード付き）'), true);
  assert.equal(audible.items[0].label.includes('＋500円分'), false);
  const bare = structuredClone(raw);
  delete bare.campaigns[1].highlight;
  delete bare.campaigns[1].ctaLabel;
  const loaded = loadCampaigns(bare, site.associateTag);
  const fragment = renderCampaignFragment(loaded, Date.parse('2026-12-22T12:00:00+09:00'));
  assert.equal(fragment.includes('Audibleプレミアムプラン 最初の3か月月額99円（500円分のギフトカード付き）'), true);
  assert.equal(fragment.includes('＋500円分'), false);
  assert.equal(fragment.includes('キャンペーンを見る →'), true);
  const hype = structuredClone(raw);
  hype.campaigns[1].highlight = '誰でも99円';
  assert.throws(() => loadCampaigns(hype, site.associateTag), /誰でも/);
});

function campaignIds(html) {
  return [...html.matchAll(/data-campaign="([^"]+)"/g)].map((m) => m[1]);
}

function assertNoConsecutiveCampaigns(html) {
  const asides = [...html.matchAll(/<aside class="campaign"/g)].map((m) => m.index);
  for (let i = 1; i < asides.length; i++) {
    const between = html.slice(asides[i - 1], asides[i]);
    const visible = between
      .replace(/<aside class="campaign"[\s\S]*?<\/aside>/, '')
      .replace(/<!--campaign-->[\s\S]*?<!--\/campaign-->/g, '')
      .replace(/<style[\s\S]*?<\/style>/g, '')
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, '');
    assert.equal(visible.length > 0, true);
  }
}

test('トップは PR を用途チップと新着のあいだに散らし、件数が変わっても連続しない', () => {
  const campaigns = loadCampaigns(raw, site.associateTag);
  const now = Date.parse('2027-01-02T12:00:00+09:00');
  const items = Array.from({ length: 8 }, (_, i) => `<li>記事${i + 1}</li>`).join('');
  const rest = Array.from({ length: 6 }, (_, i) => `<li>残り${i + 1}</li>`).join('');
  const home =
    '<main>' +
    '<section><h2>用途から逆引き</h2><nav class="use-chips"><a>チップ</a></nav></section>' +
    '<!--campaign-slot-->' +
    '<section class="home-block"><h2>新着記事</h2>' +
    `<ul class="article-list article-list--compact">${items}</ul>` +
    `<details class="article-more"><summary>すべて</summary><ul class="article-list article-list--compact">${rest}</ul></details>` +
    '</section>' +
    '<p class="home-policy">方針</p>' +
    '</main>';
  const placed = placeHomeCampaigns(home, campaigns, now);
  const ids = campaignIds(placed);
  assert.deepEqual(ids, [
    'music-unlimited-2026',
    'shueisha-dashx-12th-2026',
    'kadokawa-newyear-2027-1',
    'audible-standard-2026',
    'impress-yearend-sale-3-2026',
    'kodansha-newyear-111-2027',
    'amazon-manga-weekend-2027-01-01',
    'bomb-digital-photobook-2026',
  ]);
  assert.equal(placed.includes('<!--campaign-slot-->'), false);
  assert.equal(placed.includes('audible-premium-2026'), false);
  assert.equal(placed.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(placed.indexOf('用途から逆引き') < placed.indexOf('music-unlimited-2026'), true);
  assert.equal(placed.indexOf('music-unlimited-2026') < placed.indexOf('記事1'), true);
  assert.equal(placed.indexOf('記事1') < placed.indexOf('shueisha-dashx-12th-2026'), true);
  assert.equal(placed.indexOf('shueisha-dashx-12th-2026') < placed.indexOf('記事2'), true);
  assert.equal(placed.indexOf('記事2') < placed.indexOf('kadokawa-newyear-2027-1'), true);
  assert.equal(placed.indexOf('kadokawa-newyear-2027-1') < placed.indexOf('記事3'), true);
  assert.equal(placed.indexOf('記事3') < placed.indexOf('audible-standard-2026'), true);
  assert.equal(placed.indexOf('audible-standard-2026') < placed.indexOf('記事4'), true);
  assert.equal(placed.indexOf('記事4') < placed.indexOf('impress-yearend-sale-3-2026'), true);
  assert.equal(placed.indexOf('impress-yearend-sale-3-2026') < placed.indexOf('記事5'), true);
  assert.equal(placed.indexOf('記事5') < placed.indexOf('kodansha-newyear-111-2027'), true);
  assert.equal(placed.indexOf('kodansha-newyear-111-2027') < placed.indexOf('記事6'), true);
  assert.equal(placed.indexOf('記事6') < placed.indexOf('amazon-manga-weekend-2027-01-01'), true);
  assert.equal(placed.indexOf('amazon-manga-weekend-2027-01-01') < placed.indexOf('記事7'), true);
  assert.equal(placed.indexOf('記事7') < placed.indexOf('bomb-digital-photobook-2026'), true);
  assert.equal(placed.indexOf('bomb-digital-photobook-2026') < placed.indexOf('記事8'), true);
  assert.equal(placed.indexOf('bomb-digital-photobook-2026') < placed.indexOf('article-more'), true);
  assert.equal(placed.includes('1/4まで'), true);
  assert.equal(placed.includes('対象 199円均一'), true);
  assert.equal(placed.includes('対象 111円均一'), true);
  assert.equal(placed.includes('秋田書店 50%ポイント還元ほか'), true);
  assert.equal(placed.includes('対象タイトルがセール中'), true);
  assert.equal(placed.includes('class="campaign__badge">PR'), true);
  assert.equal(placed.includes('キャンペーンを見る →'), true);
  assertNoConsecutiveCampaigns(placed);
  assert.equal((placed.match(/tag=sunpou-22/g) || []).length >= 8, true);
  assert.equal(placed.includes('<details class="article-more">'), true);
  assert.equal(placed.slice(placed.indexOf('<details class="article-more">'), placed.indexOf('</details>')).includes('data-campaign'), false);

  const atJan1 = applyCampaignWindow(placed, Date.parse('2027-01-01T00:00:00+09:00'));
  assert.equal(atJan1.includes('kodansha-newyear-111-2027'), true);
  assert.equal(atJan1.includes('amazon-manga-weekend-2027-01-01'), true);
  assert.equal(atJan1.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(atJan1.includes('bomb-digital-photobook-2026'), true);
  assert.equal((atJan1.match(/data-campaign="/g) || []).length, 8);
  assertNoConsecutiveCampaigns(atJan1);
  assert.equal(atJan1.includes('記事1'), true);

  const atJan2 = applyCampaignWindow(placed, Date.parse('2027-01-02T12:00:00+09:00'));
  assert.equal(atJan2.includes('bomb-digital-photobook-2026'), true);
  assert.equal((atJan2.match(/data-campaign="/g) || []).length, 8);
  assertNoConsecutiveCampaigns(atJan2);

  const beforeJan1 = applyCampaignWindow(placed, Date.parse('2026-12-31T23:59:59+09:00'));
  assert.equal(beforeJan1.includes('kodansha-newyear-111-2027'), false);
  assert.equal(beforeJan1.includes('amazon-manga-weekend-2027-01-01'), false);
  assert.equal(beforeJan1.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(beforeJan1.includes('bomb-digital-photobook-2026'), true);
  assertNoConsecutiveCampaigns(beforeJan1);

  const live = campaigns.filter((c) => Date.parse(c.endAt) >= now);
  for (let n = 1; n <= live.length; n++) {
    const subset = placeHomeCampaigns(home, live.slice(0, n), now);
    assert.equal(campaignIds(subset).length, n);
    assertNoConsecutiveCampaigns(subset);
  }

  const one = placeHomeCampaigns(home, campaigns.filter((c) => c.id === 'music-unlimited-2026'), now);
  assert.deepEqual(campaignIds(one), ['music-unlimited-2026']);
  assert.equal(one.includes('<ul class="article-list article-list--compact"><li>記事1</li>'), true);

  const none = placeHomeCampaigns(home, campaigns, Date.parse('2027-01-15T00:00:00+09:00'));
  assert.equal(none.includes('data-campaign'), false);
  assert.equal(none.includes('<!--campaign-slot-->'), false);
  assert.equal(none.includes('記事1'), true);
});

test('記事は PR を本文と関連記事のあいだに散らし、1件なら末尾、Worker 除去後も連続しない', () => {
  const campaigns = loadCampaigns(raw, site.associateTag);
  const now = Date.parse('2027-01-02T12:00:00+09:00');
  const article =
    '<main><article class="post">' +
    '<h2>冒頭</h2><p>本文A</p>' +
    '<h2>結論</h2><p>本文B</p>' +
    '<h2>想定</h2><p>本文C</p>' +
    '<h2>比較</h2><p>本文D</p>' +
    '<h2>表</h2><p>本文E</p>' +
    '<h2>注意</h2><p>本文F</p>' +
    '<h2>別件</h2><p>本文G</p>' +
    '<h2>出典</h2><p>本文H</p>' +
    '<aside class="bounty" aria-label="PR"><p>Audible と Music の紹介</p></aside>' +
    '<div class="share">シェア</div>' +
    '<section class="related"><h2 class="related__title">関連記事</h2><ul class="related__list"><li>関連1</li><li>関連2</li><li>関連3</li><li>関連4</li><li>関連5</li></ul></section>' +
    '</article></main>';
  const placed = placeArticleCampaigns(article, campaigns, now, '記事');
  assert.deepEqual(campaignIds(placed), [
    'music-unlimited-2026',
    'shueisha-dashx-12th-2026',
    'kadokawa-newyear-2027-1',
    'audible-standard-2026',
    'impress-yearend-sale-3-2026',
    'kodansha-newyear-111-2027',
    'bomb-digital-photobook-2026',
    'amazon-manga-weekend-2027-01-01',
  ]);
  assert.equal(placed.includes('audible-premium-2026'), false);
  assert.equal(placed.includes('impress-yearend-sale-2-2026'), false);
  assert.equal(placed.indexOf('本文B') < placed.indexOf('music-unlimited-2026'), true);
  assert.equal(placed.indexOf('music-unlimited-2026') < placed.indexOf('想定'), true);
  assert.equal(placed.indexOf('関連2') < placed.indexOf('bomb-digital-photobook-2026'), true);
  assert.equal(placed.indexOf('bomb-digital-photobook-2026') < placed.indexOf('関連3'), true);
  assert.equal(placed.indexOf('関連5') < placed.indexOf('amazon-manga-weekend-2027-01-01'), true);
  assert.equal(placed.includes('対象 199円均一'), true);
  assert.equal(placed.includes('対象 111円均一'), true);
  assert.equal(placed.includes('対象タイトルがセール中'), true);
  assert.equal(placed.includes('class="campaign__cta"'), true);
  assertNoConsecutiveCampaigns(placed);
  const bountyAt = placed.indexOf('class="bounty"');
  const firstCamp = placed.indexOf('data-campaign="music-unlimited-2026"');
  const lastCamp = placed.lastIndexOf('data-campaign=');
  assert.equal(firstCamp < bountyAt || bountyAt < lastCamp, true);
  const betweenBountyAndNext = placed.slice(bountyAt, placed.indexOf('<aside class="campaign"', bountyAt));
  if (placed.indexOf('<aside class="campaign"', bountyAt) >= 0) {
    assert.equal(betweenBountyAndNext.includes('シェア') || betweenBountyAndNext.includes('関連'), true);
  }

  const atJan1 = applyCampaignWindow(placed, Date.parse('2027-01-01T00:00:00+09:00'));
  assert.equal(atJan1.includes('kodansha-newyear-111-2027'), true);
  assert.equal(atJan1.includes('amazon-manga-weekend-2027-01-01'), true);
  assert.equal(atJan1.includes('impress-yearend-sale-3-2026'), true);
  assert.equal(atJan1.includes('bomb-digital-photobook-2026'), true);
  assert.equal((atJan1.match(/data-campaign="/g) || []).length, 8);
  assertNoConsecutiveCampaigns(atJan1);
  assert.equal(atJan1.includes('class="bounty"'), true);

  const atJan2 = applyCampaignWindow(placed, Date.parse('2027-01-02T12:00:00+09:00'));
  assert.equal(atJan2.includes('bomb-digital-photobook-2026'), true);
  assert.equal((atJan2.match(/data-campaign="/g) || []).length, 8);
  assertNoConsecutiveCampaigns(atJan2);

  const beforeJan1 = applyCampaignWindow(placed, Date.parse('2026-12-31T23:59:59+09:00'));
  assert.equal(beforeJan1.includes('kodansha-newyear-111-2027'), false);
  assert.equal(beforeJan1.includes('amazon-manga-weekend-2027-01-01'), false);
  assert.equal(beforeJan1.includes('bomb-digital-photobook-2026'), true);
  assertNoConsecutiveCampaigns(beforeJan1);

  const live = campaigns.filter((c) => Date.parse(c.endAt) >= now);
  for (let n = 1; n <= live.length; n++) {
    const subset = placeArticleCampaigns(article, live.slice(0, n), now, '記事');
    assert.equal(campaignIds(subset).length, n);
    assertNoConsecutiveCampaigns(subset);
  }

  const one = placeArticleCampaigns(article, campaigns.filter((c) => c.id === 'music-unlimited-2026'), now, '記事');
  assert.deepEqual(campaignIds(one), ['music-unlimited-2026']);
  assert.equal(one.indexOf('関連記事') < one.indexOf('music-unlimited-2026'), true);
});
