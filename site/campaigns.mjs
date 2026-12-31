// 期間限定キャンペーンの読み込み・HTML化・dist への差し込み。
// データは content/campaigns.json。左右レールには置かない。
// トップと記事は PR カードを本文のあいだに1件ずつ散らす。連続配置はしない。
import fs from 'node:fs';
import path from 'node:path';
import { includeAtBuild, parseCampaignInstant } from './campaign-window.mjs';

const WEEKDAY = { Sun: '日', Mon: '月', Tue: '火', Wed: '水', Thu: '木', Fri: '金', Sat: '土' };
const DEFAULT_CTA = 'キャンペーンを見る →';
const HOME_FEATURED_UL = '<ul class="article-list article-list--compact">';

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
  '.campaign{box-sizing:border-box;width:100%;max-width:100%;margin:1.15rem 0;padding:1rem 1.05rem 1.05rem;' +
  'border:1px solid var(--line,#e4e7ec);border-left:4px solid var(--navy,#1f3a5f);' +
  'border-radius:14px;background:#fff;color:var(--fg,#434347);overflow-wrap:anywhere}' +
  '.campaign__meta{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem .5rem;margin:0 0 .55rem}' +
  '.campaign__badge{display:inline-block;margin:0;padding:.08rem .45em;border:1px solid #c9992c;' +
  'border-radius:3px;font-size:.68rem;font-weight:700;letter-spacing:.04em;color:#7a4a00;line-height:1.6}' +
  '.campaign__kicker,.campaign__until{display:inline-block;margin:0;padding:.08rem .5rem;border-radius:999px;' +
  'font-size:.72rem;font-weight:700;line-height:1.5}' +
  '.campaign__kicker{background:#fff4dc;color:#8a5a00}' +
  '.campaign__until{background:#eef3f8;color:#1f3a5f}' +
  '.campaign__highlight{margin:.15rem 0 .35rem;font-size:1.45rem;font-weight:800;line-height:1.3;' +
  'color:var(--navy,#1f3a5f);letter-spacing:.01em}' +
  '.campaign__title{margin:0 0 .7rem;font-size:.95rem;font-weight:700;line-height:1.5;color:var(--fg-strong,#333)}' +
  '.campaign__cta{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;' +
  'min-height:44px;margin:.15rem 0 .55rem;padding:.55rem 1.15rem;border-radius:999px;' +
  'background:var(--amazon,#ff9900);border:1px solid #e08800;color:var(--amazon-ink,#1a1408);' +
  'font-size:.95rem;font-weight:800;text-decoration:none;line-height:1.3}' +
  '.campaign__cta:hover{filter:brightness(.97);text-decoration:none}' +
  '.campaign ul,.post .campaign ul{list-style:none;margin:.35rem 0 0;padding:0}' +
  '.campaign li,.post .campaign li{margin:0;padding:.7rem 0 0}' +
  '.campaign li+li,.post .campaign li+li{margin-top:.7rem;padding-top:.7rem;border-top:1px solid var(--line,#e4e7ec)}' +
  '.campaign p,.post .campaign p{margin:0;font-size:.9rem;line-height:1.6}' +
  '.post .campaign p.campaign__note,.campaign p.campaign__note{margin:.15rem 0 0;font-size:.8rem;' +
  'line-height:1.6;color:var(--muted-on-surface,#5c636e)}' +
  '.article-list+.article-list{margin-top:0}' +
  '.article-list+.article-list>li:first-child{border-top:0}' +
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

/** until / note が endAt と食い違っていないか。全文の日時か、公式が年・時刻を出していないときの短縮「M/Dまで」。 */
export function mentionsDeadline(text, endIso) {
  return text.includes(deadlineNeedle(endIso)) || text.includes(shortUntil(endIso));
}

/** カード見出し用の短い終了日。例: 12/23まで */
export function shortUntil(endIso) {
  const ms = parseCampaignInstant(endIso);
  if (!Number.isFinite(ms)) {
    throw new Error(`endAt が ISO 8601（+09:00、秒まで）ではありません: ${endIso}`);
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Tokyo',
      month: 'numeric',
      day: 'numeric',
    })
      .formatToParts(new Date(ms))
      .map((p) => [p.type, p.value]),
  );
  return `${Number(parts.month)}/${Number(parts.day)}まで`;
}

function requireText(value, label) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${label} が空です`);
  }
  return value;
}

function optionalText(value, label) {
  if (value == null || value === '') return '';
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${label} が空です`);
  }
  return value.trim();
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

function assertNoHype(text, label) {
  if (/誰でも/.test(text)) {
    throw new Error(`${label} に誇張表現「誰でも」があります`);
  }
}

/** highlight が無いときは item.label、それも無ければ title。支払い額と特典額を「＋」で合算して作らない。 */
export function resolveHighlight(campaign, item) {
  if (item && item.highlight) return item.highlight;
  if (campaign && campaign.highlight && (!item || campaign.items.length === 1)) return campaign.highlight;
  if (item && item.label) return item.label;
  if (campaign && campaign.highlight) return campaign.highlight;
  return (campaign && campaign.title) || '';
}

export function resolveCtaLabel(campaign, item) {
  if (item && item.ctaLabel) return item.ctaLabel;
  if (campaign && campaign.ctaLabel) return campaign.ctaLabel;
  return DEFAULT_CTA;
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
    const short = shortUntil(endAt);
    const until = requireText(c.until, `${where}.until`);
    if (!mentionsDeadline(until, endAt)) {
      throw new Error(`${where}.until に「${needle}」または「${short}」が含まれていません（endAt と表記がずれています）`);
    }
    if (!Array.isArray(c.items) || !c.items.length) throw new Error(`${where}.items が空です`);
    const highlight = optionalText(c.highlight, `${where}.highlight`);
    const ctaLabel = optionalText(c.ctaLabel, `${where}.ctaLabel`);
    const items = c.items.map((item, itemIndex) => {
      const at = `${where}.items[${itemIndex}]`;
      const label = requireText(item.label, `${at}.label`);
      const href = requireText(item.href, `${at}.href`);
      const note = requireText(item.note, `${at}.note`);
      const itemHighlight = optionalText(item.highlight, `${at}.highlight`);
      const itemCta = optionalText(item.ctaLabel, `${at}.ctaLabel`);
      assertAmazonHref(href, associateTag, at);
      if (!mentionsDeadline(note, endAt)) {
        throw new Error(`${at}.note に終了日時「${needle}」または「${short}」がありません`);
      }
      if (item.noPrice) {
        assertNoFixedPrice(`${label}\n${note}\n${itemHighlight}`, at);
      }
      assertNoHype(`${label}\n${note}\n${itemHighlight}\n${highlight}\n${ctaLabel}\n${itemCta}`, at);
      return {
        label,
        href,
        note,
        noPrice: Boolean(item.noPrice),
        highlight: itemHighlight,
        ctaLabel: itemCta,
      };
    });
    const title = requireText(c.title, `${where}.title`);
    assertNoHype(`${title}\n${until}\n${highlight}\n${ctaLabel}`, where);
    return {
      id,
      startAt,
      endAt,
      badge: requireText(c.badge, `${where}.badge`),
      kicker: requireText(c.kicker, `${where}.kicker`),
      title,
      until,
      highlight,
      ctaLabel,
      items,
    };
  });
}

function renderCta(item, campaign) {
  return (
    `<a class="campaign__cta" href="${escHtml(item.href)}" rel="nofollow sponsored noopener noreferrer" target="_blank">` +
    `${escHtml(resolveCtaLabel(campaign, item))}</a>`
  );
}

function renderAside(c) {
  const short = shortUntil(c.endAt);
  let body;
  if (c.items.length === 1) {
    const item = c.items[0];
    const highlight = resolveHighlight(c, item);
    const offer = item.label && item.label !== highlight
      ? `<p class="campaign__offer">${escHtml(item.label)}</p>`
      : '';
    body =
      `<p class="campaign__highlight">${escHtml(highlight)}</p>` +
      `<p class="campaign__title">${escHtml(c.title)}</p>` +
      offer +
      renderCta(item, c) +
      `<p class="campaign__note">${escHtml(item.note)}</p>`;
  } else {
    const head = c.highlight
      ? `<p class="campaign__highlight">${escHtml(c.highlight)}</p>`
      : '';
    const items = c.items
      .map(
        (item) =>
          '<li>' +
          `<p class="campaign__highlight">${escHtml(resolveHighlight({ ...c, highlight: '' }, item))}</p>` +
          `<p class="campaign__offer">${escHtml(item.label)}</p>` +
          renderCta(item, c) +
          `<p class="campaign__note">${escHtml(item.note)}</p>` +
          '</li>',
      )
      .join('');
    body = `${head}<p class="campaign__title">${escHtml(c.title)}</p><ul>${items}</ul>`;
  }
  return (
    `<aside class="campaign" data-campaign="${escHtml(c.id)}" data-start="${escHtml(c.startAt)}" data-end="${escHtml(c.endAt)}" data-campaign-end="${escHtml(c.endAt)}" hidden aria-label="PR 期間限定">` +
    `<p class="campaign__meta">` +
    `<span class="campaign__badge">${escHtml(c.badge)}</span>` +
    `<span class="campaign__kicker">${escHtml(c.kicker)}</span>` +
    `<span class="campaign__until">${escHtml(short)}</span>` +
    `</p>` +
    body +
    '</aside>'
  );
}

/** 1キャンペーン＝1スロット。Worker が期限切れを削るとスロットごと消える。 */
export function renderCampaignSlot(campaign) {
  return `<!--campaign-->${CAMPAIGN_STYLE}${renderAside(campaign)}${CLIENT_SCRIPT}<!--/campaign-->`;
}

/** 終了済みを除いたキャンペーンの HTML。0件なら空文字（スタイルもスクリプトも出さない）。 */
export function renderCampaignFragment(campaigns, nowMs) {
  const live = campaigns.filter((c) => includeAtBuild(c.endAt, nowMs));
  if (!live.length) return '';
  return live.map(renderCampaignSlot).join('');
}

function insertBefore(html, marker, block, label) {
  const count = html.split(marker).length - 1;
  if (count !== 1) throw new Error(`campaign: ${label} の ${marker} が ${count} 個です`);
  return html.replace(marker, `${block}\n${marker}`);
}

function listItems(inner) {
  return inner.match(/<li\b[\s\S]*?<\/li>/g) || [];
}

function rebuildSplitList(ulOpen, items, chunkSize, blocks) {
  const parts = [];
  let used = 0;
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    parts.push(`${ulOpen}${chunk.join('')}</ul>`);
    if (used < blocks.length && i + chunkSize < items.length) {
      parts.push(blocks[used]);
      used += 1;
    }
  }
  return { html: parts.join('\n'), used };
}

function splitFirstList(html, ulOpen, chunkSize, blocks) {
  if (!blocks.length) return { html, used: 0 };
  const start = html.indexOf(ulOpen);
  if (start < 0) return { html, used: 0 };
  const innerStart = start + ulOpen.length;
  const ulEnd = html.indexOf('</ul>', innerStart);
  if (ulEnd < 0) return { html, used: 0 };
  const items = listItems(html.slice(innerStart, ulEnd));
  if (items.length <= chunkSize) return { html, used: 0 };
  const rebuilt = rebuildSplitList(ulOpen, items, chunkSize, blocks);
  return {
    html: html.slice(0, start) + rebuilt.html + html.slice(ulEnd + 5),
    used: rebuilt.used,
  };
}

function firstListLength(html, ulOpen) {
  const start = html.indexOf(ulOpen);
  if (start < 0) return 0;
  const innerStart = start + ulOpen.length;
  const ulEnd = html.indexOf('</ul>', innerStart);
  if (ulEnd < 0) return 0;
  return listItems(html.slice(innerStart, ulEnd)).length;
}

function splitCapacity(itemCount, chunkSize) {
  if (itemCount <= chunkSize || chunkSize < 1) return 0;
  let cap = 0;
  for (let i = 0; i < itemCount; i += chunkSize) {
    if (i + chunkSize < itemCount) cap += 1;
  }
  return cap;
}

/** 余り件数に足りる範囲で、できるだけ大きい分割幅を選ぶ。 */
function chooseChunkSize(itemCount, needed, preferred) {
  if (needed <= 0 || itemCount <= 1) return preferred;
  for (let chunk = preferred; chunk >= 1; chunk--) {
    if (splitCapacity(itemCount, chunk) >= needed) return chunk;
  }
  return 1;
}

function h2Indexes(html, from, to) {
  const out = [];
  const re = /<h2\b[^>]*>/g;
  let m;
  while ((m = re.exec(html))) {
    if (m.index >= from && m.index < to) out.push(m.index);
  }
  return out;
}

function insertAtPoints(html, points, blocks) {
  const ordered = [...points].sort((a, b) => b - a);
  let next = html;
  let used = 0;
  const take = [...blocks];
  // 後ろから入れる。points は文書順、blocks も文書順で割り当てる。
  const assigned = [];
  for (let i = 0; i < ordered.length && take.length; i++) {
    assigned.push({ index: points[i], block: take.shift() });
    used += 1;
  }
  assigned.sort((a, b) => b.index - a.index);
  for (const row of assigned) {
    next = next.slice(0, row.index) + row.block + '\n' + next.slice(row.index);
  }
  return { html: next, rest: take, used };
}

function placeHomeAfterPolicy(html, block) {
  const policyAt = html.indexOf('<p class="home-policy">');
  if (policyAt < 0) return null;
  const policyEnd = html.indexOf('</p>', policyAt);
  if (policyEnd < 0) return null;
  const insertAt = policyEnd + 4;
  // 方針文の直後にすでにカードがあるときは、その後ろへ足すと連続するので置かない。
  if (/^\s*<!--campaign-->/.test(html.slice(insertAt))) return null;
  return html.slice(0, insertAt) + '\n' + block + html.slice(insertAt);
}

/** トップ: 用途チップ直下 → 新着のあいだ → 一覧の下。余りは閉じた「すべての記事」の外へ置く。 */
export function placeHomeCampaigns(html, campaigns, nowMs) {
  const live = campaigns.filter((c) => includeAtBuild(c.endAt, nowMs));
  let next = html.includes('<!--campaign-slot-->') ? html.replace('<!--campaign-slot-->', '') : html;
  if (!live.length) return next;
  const slots = live.map(renderCampaignSlot);
  const first = slots.shift();
  if (html.includes('<!--campaign-slot-->')) {
    next = html.replace('<!--campaign-slot-->', first);
  } else {
    next = insertBefore(next, '</main>', first, 'トップ');
  }
  if (!slots.length) return next;

  const featuredCount = firstListLength(next, HOME_FEATURED_UL);
  const hasMore = next.includes('<details class="article-more">');
  const hasPolicy = next.includes('<p class="home-policy">');
  const reservedTail = (hasMore ? 2 : 0) + (hasPolicy ? 1 : 0);
  const featuredNeed = Math.max(0, slots.length - reservedTail);
  const featuredChunk = chooseChunkSize(featuredCount, featuredNeed, 3);
  const featured = splitFirstList(next, HOME_FEATURED_UL, featuredChunk, slots);
  next = featured.html;
  slots.splice(0, featured.used);

  if (slots.length && next.includes('<details class="article-more">')) {
    const moreAt = next.indexOf('<details class="article-more">');
    next = next.slice(0, moreAt) + slots.shift() + '\n' + next.slice(moreAt);
  } else if (slots.length && next.includes('<p class="home-policy">')) {
    const policyAt = next.indexOf('<p class="home-policy">');
    next = next.slice(0, policyAt) + slots.shift() + '\n' + next.slice(policyAt);
  }

  if (slots.length) {
    const moreStart = next.indexOf('<details class="article-more">');
    if (moreStart >= 0) {
      const moreEnd = next.indexOf('</details>', moreStart);
      if (moreEnd >= 0) {
        const insertAt = moreEnd + '</details>'.length;
        next = next.slice(0, insertAt) + '\n' + slots.shift() + next.slice(insertAt);
      }
    }
  }

  if (slots.length && next.includes('<p class="home-policy">')) {
    const placed = placeHomeAfterPolicy(next, slots[0]);
    if (placed) {
      next = placed;
      slots.shift();
    } else {
      const policyAt = next.indexOf('<p class="home-policy">');
      const before = next.slice(0, policyAt);
      if (!/<!--\/campaign-->\s*$/.test(before)) {
        next = next.slice(0, policyAt) + slots.shift() + '\n' + next.slice(policyAt);
      }
    }
  }

  if (slots.length) {
    throw new Error('campaign: トップに PR を散らす隙間が足りません');
  }
  return next;
}

function relatedListBounds(html) {
  const related = html.indexOf('<section class="related">');
  if (related < 0) return null;
  const ulOpen = '<ul class="related__list">';
  const ulAt = html.indexOf(ulOpen, related);
  if (ulAt < 0) return null;
  const innerStart = ulAt + ulOpen.length;
  const ulEnd = html.indexOf('</ul>', innerStart);
  if (ulEnd < 0) return null;
  return { related, ulOpen, ulAt, innerStart, ulEnd };
}

/** 記事: 本文の h2 のあいだ → 関連記事の下。1件だけなら関連記事の下。余りは関連リストを割る。 */
export function placeArticleCampaigns(html, campaigns, nowMs, label = '記事') {
  const live = campaigns.filter((c) => includeAtBuild(c.endAt, nowMs));
  if (!live.length) return html;
  const slots = live.map(renderCampaignSlot);
  if (slots.length === 1) {
    return insertBefore(html, '</article>', slots[0], label);
  }
  const articleStart = html.indexOf('<article');
  const articleEnd = html.indexOf('</article>');
  if (articleStart < 0 || articleEnd < 0) throw new Error(`campaign: ${label} に article がありません`);
  const related = html.indexOf('<section class="related">');
  const bodyEnd = related >= 0 && related < articleEnd ? related : articleEnd;
  const firstBuy = html.indexOf('class="buy"');
  // 最初の買いリンクより前には置かない（本文の導線を後ろへずらさない）。
  const from = firstBuy >= 0 ? Math.max(articleStart, firstBuy) : articleStart;
  const heads = h2Indexes(html, from, bodyEnd);
  const startAt = firstBuy >= 0 ? 0 : 2;
  const h2Points = (stride) => {
    const points = [];
    for (let i = startAt; i < heads.length; i += stride) points.push(heads[i]);
    points.push(articleEnd);
    return [...new Set(points)].sort((a, b) => a - b);
  };
  const relatedItems = (() => {
    const bounds = relatedListBounds(html);
    if (!bounds) return 0;
    return listItems(html.slice(bounds.innerStart, bounds.ulEnd)).length;
  })();
  const relatedCap = splitCapacity(relatedItems, 2) + (html.includes('<section class="related">') ? 1 : 0);
  // 本文の h2 を飛ばし飛ばしに使い、足りなければ間隔を詰める。関連記事の直後は末尾と隣り合うので使わない。
  let unique = h2Points(2);
  if (unique.length + relatedCap < slots.length) unique = h2Points(1);
  const placed = insertAtPoints(html, unique, slots);
  let next = placed.html;
  const rest = placed.rest;
  if (rest.length) {
    const bounds = relatedListBounds(next);
    if (bounds) {
      const items = listItems(next.slice(bounds.innerStart, bounds.ulEnd));
      if (items.length > 1 && splitCapacity(items.length, 2) > 0) {
        const relatedChunk =
          splitCapacity(items.length, 2) >= rest.length ? 2 : chooseChunkSize(items.length, rest.length, 2);
        const rebuilt = rebuildSplitList(bounds.ulOpen, items, relatedChunk, rest);
        next = next.slice(0, bounds.ulAt) + rebuilt.html + next.slice(bounds.ulEnd + 5);
        rest.splice(0, rebuilt.used);
      }
    }
  }
  while (rest.length) {
    // 末尾に足すと連続するので、関連記事の直前（シェアの後）へ1件だけ置く。
    const block = rest.shift();
    const rel = next.indexOf('<section class="related">');
    if (rel >= 0 && !/<!--\/campaign-->\s*$/.test(next.slice(0, rel))) {
      next = next.slice(0, rel) + block + '\n' + next.slice(rel);
    } else {
      throw new Error(`campaign: ${label} に PR を散らす隙間が足りません`);
    }
  }
  return next;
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
    if (!visible) {
      throw new Error(`campaign: ${label} で PR カードが連続しています`);
    }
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
      next = placeHomeCampaigns(html, campaigns, nowMs);
      label = 'トップ';
    } else if (html.includes('property="og:type" content="article"')) {
      const rel = path.relative(distDir, file);
      next = placeArticleCampaigns(html, campaigns, nowMs, rel);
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
