// 期間限定キャンペーンの「いま出してよいか」。
// ビルド（campaigns.mjs）・配信 Worker（src/index.js）・ページ内スクリプトは
// どれも同じ境界にする。start と end は両端を含む。end の 1ms 後は出さない。
// 日時が読めないときは出さない（終了後の誤表示を避ける側に倒す）。

const ISO_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+09:00$/;

export function parseCampaignInstant(iso) {
  if (typeof iso !== 'string' || !ISO_TIME.test(iso)) return NaN;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : NaN;
}

/** 画面に出してよい時刻か。start <= now <= end。 */
export function inWindow(startIso, endIso, nowMs) {
  const start = parseCampaignInstant(startIso);
  const end = parseCampaignInstant(endIso);
  if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isFinite(nowMs)) return false;
  return nowMs >= start && nowMs <= end;
}

/** ビルドに含めてよいか。まだ終わっていないもの（開始前も含む）。終了済みは含めない。 */
export function includeAtBuild(endIso, nowMs) {
  const end = parseCampaignInstant(endIso);
  if (!Number.isFinite(end) || !Number.isFinite(nowMs)) return false;
  return nowMs <= end;
}

/**
 * HTML 文書として Worker に通すパス。CSS・画像・XML は false。
 * 拡張子の無い `/` と末尾スラッシュ、および `.html` だけ。
 */
export function isHtmlDocumentPath(pathname) {
  if (typeof pathname !== 'string' || pathname.includes('\0')) return false;
  if (pathname === '/') return true;
  if (pathname.endsWith('/')) return true;
  const lower = pathname.toLowerCase();
  return lower.endsWith('.html') || lower.endsWith('.htm');
}

function asideInWindow(aside, nowMs) {
  const start = /\bdata-start="([^"]*)"/.exec(aside);
  const end = /\bdata-end="([^"]*)"/.exec(aside);
  if (!start || !end) return false;
  return inWindow(start[1], end[1], nowMs);
}

/**
 * `<!--campaign-->` ブロックのうち、now が期間外の aside を削る。
 * 1件も残らなければブロックごと消す。全部残すときは文字列を変えない。
 * カードをページ内に散らしたあとも、ブロック単位で同じ処理をする。
 */
export function applyCampaignWindow(html, nowMs) {
  if (typeof html !== 'string' || !html.includes('<!--campaign-->')) return html;
  return html.replace(/<!--campaign-->[\s\S]*?<!--\/campaign-->/g, (block) => {
    const asides = block.match(/<aside\b[^>]*\bdata-campaign\b[^>]*>[\s\S]*?<\/aside>/g) || [];
    const live = asides.filter((aside) => asideInWindow(aside, nowMs));
    if (!live.length) return '';
    if (live.length === asides.length) return block;
    const style = (block.match(/<style data-campaign-style>[\s\S]*?<\/style>/) || [''])[0];
    const script = (block.match(/<script data-campaign-clock>[\s\S]*?<\/script>/) || [''])[0];
    return `<!--campaign-->${style}${live.join('')}${script}<!--/campaign-->`;
  });
}
