// 期間限定キャンペーンの読み込み・HTML化・dist への差し込み。
// データは content/campaigns.json。左右レールには置かない。
// トップは <!--campaign-slot-->（カテゴリ格子・用途チップの直下）。記事は本文カラムの末尾。
import fs from 'node:fs';
import path from 'node:path';
import { includeAtBuild, parseCampaignInstant } from './campaign-window.mjs';

const WEEKDAY = { Sun: '日', Mon: '月', Tue: '火', Wed: '水', Thu: '木', Fri: '金', Sat: '土' };

// ページ内スクリプト。inWindow と同じ境界（start <= now <= end）。
// 初期状態は aside の hidden。期限外は要素ごと消す。期限切れのキャッシュが一瞬も見えないようにする。
const CLIENT_SCRIPT =
  '<script data-campaign-clock>' +
  '(function(){' +
  'function apply(){' +
  'var nodes=document.querySelectorAll("aside[data-campaign]");' +
  'var now=Date.now();' +
  'for(var i=0;i<nodes.length;i++){' +
  'var el=nodes[i];' +
  'var start=Date.parse(el.getAttribute("data-start"));' +
  'var end=Date.parse(el.getAttribute("data-end"));' +
  'if(!isFinite(start)||!isFinite(end)||now<start||now>end)el.remove();' +
  'else el.hidden=false;' +
  '}' +
  '}' +
  'apply();' +
  'addEventListener("pageshow",apply);' +
  '})();' +
  '</script>';

const CAMPAIGN_STYLE =
  '<style data-campaign-style>' +
  '.campaign[hidden]{display:none !important}' +
  '.campaign{box-sizing:border-box;width:100%;margin:1.75rem 0 0;padding:.85rem 1rem .95rem;' +
  'border:1px solid var(--line,#e4e7ec);border-left:4px solid var(--navy,#014172);' +
  'border-radius:8px;background:var(--surface,#f5f6f8);color:var(--fg,#434347)}' +
  '.campaign__badge{display:inline-block;margin:0 0 .35rem;padding:0 .4em;border:1px solid #c9992c;' +
  'border-radius:3px;font-size:.68rem;font-weight:700;letter-spacing:.04em;color:#7a4a00;line-height:1.6}' +
  '.campaign__kicker{margin:0;font-size:.75rem;letter-spacing:.04em;color:var(--muted-on-surface,#5c636e)}' +
  '.campaign__title{margin:.15rem 0 .2rem;font-size:1rem;font-weight:700;line-height:1.5;color:var(--fg-strong,#333)}' +
  '.campaign__until{margin:0;font-size:.85rem;color:var(--muted-on-surface,#5c636e)}' +
  '.campaign ul,.post .campaign ul{list-style:none;margin:.65rem 0 0;padding:0}' +
  '.campaign li,.post .campaign li{margin:0;padding:.6rem 0 0}' +
  '.campaign li+li,.post .campaign li+li{margin-top:.6rem;padding-top:.6rem;border-top:1px solid var(--line,#e4e7ec)}' +
  '.campaign p,.post .campaign p{margin:0;font-size:.9rem;line-height:1.6}' +
  '.post .campaign p.campaign__note,.campaign p.campaign__note{margin:.25rem 0 0;font-size:.82rem;' +
  'line-height:1.6;color:var(--muted-on-surface,#5c636e)}' +
  '</style>';

export function escHtml(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

/** endAt を日本時間で読んだ「YYYY年M月D日（曜）HH:MM」と until / note が食い違っていないか。 */
export function deadlineNeedle(endIso) {
  const ms = parseCampaignInstant(endIso);
  if (!Number.isFinite(ms)) {
    throw new Error(`endAt が ISO 8601（+09:00、秒まで）ではありません: ${endIso}`);
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Tokyo',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(ms))
      .map((p) => [p.type, p.value]),
  );
  const weekday = WEEKDAY[parts.weekday];
  if (!weekday) throw new Error(`endAt の曜日を読めません: ${endIso}`);
  const month = String(Number(parts.month));
  const day = String(Number(parts.day));
  return `${parts.year}年${month}月${day}日（${weekday}）${parts.hour}:${parts.minute}`;
}

function requireText(value, label) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${label} が空です`);
  }
  return value;
}

function assertAmazonHref(href, associateTag, label) {
  let url;
  try {
    url = new URL(href);
  } catch {
    throw new Error(`${label} の href が URL ではありません`);
  }
  if (url.protocol !== 'https:' || url.hostname !== 'www.amazon.co.jp') {
    throw new Error(`${label} の href は https://www.amazon.co.jp/ に限る: ${href}`);
  }
  const tags = url.searchParams.getAll('tag');
  if (tags.length !== 1 || tags[0] !== associateTag) {
    throw new Error(`${label} の tag は ${associateTag} が1つだけ必要です: ${href}`);
  }
}

function assertNoFixedPrice(text, label) {
  if (/[¥￥円]/.test(text) || /\d+\s*[%％]/.test(text)) {
    throw new Error(`${label} は価格を書かない項目です（円・¥・割引率を含めない）`);
  }
}

export function loadCampaigns(raw, associateTag) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.campaigns)) {
    throw new Error('content/campaigns.json に campaigns 配列がありません');
  }
  if (typeof associateTag !== 'string' || !associateTag) {
    throw new Error('associateTag がありません');
  }
  const seen = new Set();
  return raw.campaigns.map((c, index) => {
    const where = `campaigns[${index}]`;
    if (!c || typeof c !== 'object') throw new Error(`${where} がオブジェクトではありません`);
    const id = requireText(c.id, `${where}.id`);
    if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`${where}.id は英小文字・数字・ハイフンだけにしてください`);
    if (seen.has(id)) throw new Error(`campaign id が重複しています: ${id}`);
    seen.add(id);
    const startAt = requireText(c.startAt, `${where}.startAt`);
    const endAt = requireText(c.endAt, `${where}.endAt`);
    const startMs = parseCampaignInstant(startAt);
    const endMs = parseCampaignInstant(endAt);
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
      throw new Error(`${where} の日時は 2026-12-07T23:59:59+09:00 の形にしてください`);
    }
    if (endMs <= startMs) throw new Error(`${where} は endAt が startAt より後である必要があります`);
    const needle = deadlineNeedle(endAt);
    const until = requireText(c.until, `${where}.until`);
    if (!until.includes(needle)) {
      throw new Error(`${where}.until に「${needle}」が含まれていません（endAt と表記がずれています）`);
    }
    if (!Array.isArray(c.items) || !c.items.length) throw new Error(`${where}.items が空です`);
    const items = c.items.map((item, itemIndex) => {
      const at = `${where}.items[${itemIndex}]`;
      const label = requireText(item.label, `${at}.label`);
      const href = requireText(item.href, `${at}.href`);
      const note = requireText(item.note, `${at}.note`);
      assertAmazonHref(href, associateTag, at);
      if (!note.includes(needle)) {
        throw new Error(`${at}.note に終了日時「${needle}」がありません`);
      }
      if (item.noPrice) assertNoFixedPrice(`${label}\n${note}`, at);
      return { label, href, note, noPrice: Boolean(item.noPrice) };
    });
    return {
      id,
      startAt,
      endAt,
      badge: requireText(c.badge, `${where}.badge`),
      kicker: requireText(c.kicker, `${where}.kicker`),
      title: requireText(c.title, `${where}.title`),
      until,
      items,
    };
  });
}

function renderAside(c) {
  const items = c.items
    .map(
      (item) =>
        '<li>' +
        `<a href="${escHtml(item.href)}" rel="nofollow sponsored noopener noreferrer" target="_blank">${escHtml(item.label)}</a>` +
        `<p class="campaign__note">${escHtml(item.note)}</p>` +
        '</li>',
    )
    .join('');
  return (
    `<aside class="campaign" data-campaign="${escHtml(c.id)}" data-start="${escHtml(c.startAt)}" data-end="${escHtml(c.endAt)}" hidden aria-label="PR 期間限定">` +
    `<p class="campaign__badge">${escHtml(c.badge)}</p>` +
    `<p class="campaign__kicker">${escHtml(c.kicker)}</p>` +
    `<p class="campaign__title">${escHtml(c.title)}</p>` +
    `<p class="campaign__until">${escHtml(c.until)}</p>` +
    `<ul>${items}</ul>` +
    '</aside>'
  );
}

/** 終了済みを除いたキャンペーンの HTML。0件なら空文字（スタイルもスクリプトも出さない）。 */
export function renderCampaignFragment(campaigns, nowMs) {
  const live = campaigns.filter((c) => includeAtBuild(c.endAt, nowMs));
  if (!live.length) return '';
  const asides = live.map(renderAside).join('');
  return `<!--campaign-->${CAMPAIGN_STYLE}${asides}${CLIENT_SCRIPT}<!--/campaign-->`;
}

function insertBefore(html, marker, block, label) {
  const count = html.split(marker).length - 1;
  if (count !== 1) throw new Error(`campaign: ${label} の ${marker} が ${count} 個です`);
  return html.replace(marker, `${block}\n${marker}`);
}

function assertPlaced(html, label, disclosure) {
  const mainStart = html.indexOf('<main');
  const mainEnd = html.indexOf('</main>');
  const camp = html.indexOf('<!--campaign-->');
  if (mainStart < 0 || mainEnd < 0 || camp < 0 || !(camp > mainStart && camp < mainEnd)) {
    throw new Error(`campaign: ${label} の枠が本文カラム（main）の中にありません`);
  }
  if (html.slice(0, mainStart).includes('data-campaign') || html.slice(mainEnd).includes('<!--campaign-->')) {
    throw new Error(`campaign: ${label} の枠がレールまたはサイドバーに入っています`);
  }
  if (!/<aside class="campaign"[^>]* hidden[> ]/.test(html)) {
    throw new Error(`campaign: ${label} の初期状態が hidden ではありません`);
  }
  if (!html.includes(disclosure)) {
    throw new Error(`campaign: ${label} からアソシエイトの開示文言が消えました`);
  }
  const related = html.lastIndexOf('class="related"');
  if (related >= 0 && camp < related) {
    throw new Error(`campaign: ${label} が関連記事より前に出ています`);
  }
}

export function embedCampaigns(distDir, options = {}) {
  const root = options.root || import.meta.dirname;
  const site = JSON.parse(fs.readFileSync(path.join(root, 'content/site.json'), 'utf8'));
  const raw = JSON.parse(fs.readFileSync(path.join(root, 'content/campaigns.json'), 'utf8'));
  const nowMs = options.nowMs ?? Date.now();
  if (!site.affiliateEnabled) {
    console.log('campaigns: affiliateEnabled が false のため枠を出していません');
    return { pages: 0, fragment: '' };
  }
  const campaigns = loadCampaigns(raw, site.associateTag);
  const fragment = renderCampaignFragment(campaigns, nowMs);
  if (!fragment) {
    console.log('campaigns: 期限内のキャンペーンがないため枠を出していません');
    return { pages: 0, fragment: '' };
  }
  let pages = 0;
  const home = path.join(distDir, 'index.html');
  const files = [];
  const stack = [distDir];
  while (stack.length) {
    const dir = stack.pop();
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) stack.push(full);
      else if (name.endsWith('.html')) files.push(full);
    }
  }
  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    if (html.includes('<!--campaign-->')) {
      throw new Error(`campaign: 差し込み前なのにマーカーがあります: ${file}`);
    }
    let next = null;
    let label = null;
    if (file === home) {
      if (html.includes('<!--campaign-slot-->')) {
        next = html.replace('<!--campaign-slot-->', fragment);
      } else {
        next = insertBefore(html, '</main>', fragment, 'トップ');
      }
      label = 'トップ';
    } else if (html.includes('property="og:type" content="article"')) {
      const rel = path.relative(distDir, file);
      next = insertBefore(html, '</article>', fragment, rel);
      label = rel;
    }
    if (!next) continue;
    assertPlaced(next, label, site.affiliateDisclosure);
    if (label !== 'トップ' && !next.includes('class="pr-notice"')) {
      throw new Error(`campaign: ${label} の PR 表記がありません`);
    }
    fs.writeFileSync(file, next);
    pages += 1;
  }
  const ids = campaigns.filter((c) => includeAtBuild(c.endAt, nowMs)).map((c) => c.id);
  console.log(`campaigns: ${ids.join(', ')} を ${pages} ページ（トップと記事）に入れました`);
  return { pages, fragment, ids };
}
