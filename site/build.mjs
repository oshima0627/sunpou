/**
 * Inflate AF-wired build from build.z*.txt (zlib+base64) then run.
 * Patches: prefer bannerHtmlSide for right rail; wire left rail (sidebarLeft);
 *          homepage left+right Moshimo rails (pickHome*);
 *          fridge articles (3) embed official Rakuten table widgets from content/rakuten-products.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';

const ROOT = import.meta.dirname;
const names = ['build.z1.txt', 'build.z2.txt', 'build.z3.txt', 'build.z4.txt'];
const b64 = names.map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8').trim()).join('');
let code = zlib.inflateSync(Buffer.from(b64, 'base64')).toString('utf8');

const OLD_SIDE = "  let sideKeys = sideExtract.sides;\n  if (!sideKeys.length && site.affiliateEnabled) {\n    const cat = af.categoryAfPool(a.category);\n    if (cat.length) sideKeys = [{ key: cat[0], label: undefined }];\n  }\n  if (leftExtract.lefts.length) {\n    for (const { key } of leftExtract.lefts) {\n      if (!af.isAfEntryKey(key)) {\n        throw new Error(\n          `[[AFLeft:${key}]] \u304c content/links.json \u306b\u3042\u308a\u307e\u305b\u3093` +\n            ' / \u5bfe\u51e6: content/links.json \u306b\u30ad\u30fc\u3092\u8db3\u3059\uff08\u5de6\u30ec\u30fc\u30eb\u306f\u672a\u914d\u7dda\u306e\u305f\u3081 AFSide \u3092\u4f7f\u3046\uff09',\n        );\n      }\n    }\n  }\n  const bodyMd = af.stripBodyAfMarkers(leftExtract.body);\n";
const NEW_SIDE = "  let sideKeys = sideExtract.sides;\n  if (!sideKeys.length && site.affiliateEnabled) {\n    sideKeys = af.pickCategorySideKeys(a.category);\n  }\n  let leftKeys = leftExtract.lefts;\n  if (leftKeys.length) {\n    for (const { key } of leftKeys) {\n      if (!af.isAfEntryKey(key)) {\n        throw new Error(\n          `[[AFLeft:${key}]] \u304c content/links.json \u306b\u3042\u308a\u307e\u305b\u3093` +\n            ' / \u5bfe\u51e6: content/links.json \u306b\u30ad\u30fc\u3092\u8db3\u3059',\n        );\n      }\n    }\n  } else if (site.affiliateEnabled) {\n    leftKeys = af.pickCategoryLeftKeys(a.category, sideKeys);\n  }\n  const bodyMd = af.stripBodyAfMarkers(leftExtract.body);\n";
const OLD_ADS = "  const sideAdsHtml = af.sideAdsWidget(sideKeys);\n";
const NEW_ADS = "  const sideAdsHtml = af.sideAdsWidget(sideKeys);\n  const leftAdsHtml = af.leftAdsWidget(leftKeys);\n";
const OLD_RENDER = "      sidebar: side(\n        // \u76ee\u6b21\u306f\u672c\u6587\u4e2d\u3068\u30b5\u30a4\u30c9\u30d0\u30fc\u306e2\u304b\u6240\u306b\u51fa\u529b\u3057\u3066\u3044\u308b\u304c\u3001**\u540c\u6642\u306b\u898b\u3048\u308b\u306e\u306f\u7247\u65b9\u3060\u3051**\u3002\n        // 901px \u4ee5\u4e0a\u306f\u8ffd\u5f93\u3059\u308b\u30b5\u30a4\u30c9\u30d0\u30fc\u7248\u3001900px \u4ee5\u4e0b\uff08\u30b5\u30a4\u30c9\u30d0\u30fc\u304c\u672c\u6587\u306e\u4e0b\u306b\u843d\u3061\u308b\u5e45\uff09\u306f\n        // \u672c\u6587\u4e2d\u306e\u7248\u3092 CSS \u3067\u51fa\u3057\u5206\u3051\u308b\u3002\u4e21\u65b9\u898b\u3048\u3066\u3044\u305f\u3068\u304d\u306f\u540c\u3058\u30ea\u30b9\u30c8\u304c2\u56de\u4e26\u3093\u3067\u3044\u305f\u3002\n        (hasToc(parsed.headings) ? widget('\u76ee\u6b21', `<div class=\"toc toc--side\">${tocList(parsed.headings)}</div>`, 'widget--toc') : '') +\n        sideAdsHtml +\n        aboutWidget +\n        widget('\u65b0\u7740\u8a18\u4e8b', postListHtml(byRecent.slice(0, 5))) +\n        categoryWidget\n      ),\n";
const NEW_RENDER = "      sidebarLeft: leftAdsHtml,\n      sidebar: side(\n        // \u76ee\u6b21\u306f\u672c\u6587\u4e2d\u3068\u30b5\u30a4\u30c9\u30d0\u30fc\u306e2\u304b\u6240\u306b\u51fa\u529b\u3057\u3066\u3044\u308b\u304c\u3001**\u540c\u6642\u306b\u898b\u3048\u308b\u306e\u306f\u7247\u65b9\u3060\u3051**\u3002\n        // 901px \u4ee5\u4e0a\u306f\u8ffd\u5f93\u3059\u308b\u30b5\u30a4\u30c9\u30d0\u30fc\u7248\u3001900px \u4ee5\u4e0b\uff08\u30b5\u30a4\u30c9\u30d0\u30fc\u304c\u672c\u6587\u306e\u4e0b\u306b\u843d\u3061\u308b\u5e45\uff09\u306f\n        // \u672c\u6587\u4e2d\u306e\u7248\u3092 CSS \u3067\u51fa\u3057\u5206\u3051\u308b\u3002\u4e21\u65b9\u898b\u3048\u3066\u3044\u305f\u3068\u304d\u306f\u540c\u3058\u30ea\u30b9\u30c8\u304c2\u56de\u4e26\u3093\u3067\u3044\u305f\u3002\n        (hasToc(parsed.headings) ? widget('\u76ee\u6b21', `<div class=\"toc toc--side\">${tocList(parsed.headings)}</div>`, 'widget--toc') : '') +\n        sideAdsHtml +\n        aboutWidget +\n        widget('\u65b0\u7740\u8a18\u4e8b', postListHtml(byRecent.slice(0, 5))) +\n        categoryWidget\n      ),\n";

if (!code.includes(OLD_SIDE)) {
  throw new Error('build.mjs patch: sideKeys/leftKeys block not found — z blobs may have changed');
}
code = code.replace(OLD_SIDE, NEW_SIDE);

if (!code.includes(OLD_ADS)) {
  throw new Error('build.mjs patch: sideAdsHtml line not found');
}
code = code.replace(OLD_ADS, NEW_ADS);

if (!code.includes(OLD_RENDER)) {
  throw new Error('build.mjs patch: article sidebar render block not found');
}
code = code.replace(OLD_RENDER, NEW_RENDER);

// Amazon 直リンク（content/amazon-products.json）。
// [[LINK:商品名]] の商品名がこの台帳にあれば https://www.amazon.co.jp/dp/<ASIN>?tag=<associateTag> へ、
// なければ従来どおり検索結果ページへ。台帳に載せるのは、商品ページを開いて
// 製品名・型番・サイズが記事の機種と一致したものだけ（確認日と Amazon 上の商品名を残す）。
// links.json に置かないのは、links.json の全キーが「バナー」として扱われるため。
const OLD_LINK_URL = "    const url = `https://www.amazon.co.jp/s?k=${encodeURIComponent(term)}&tag=${encodeURIComponent(site.associateTag)}`;\n";
const NEW_LINK_URL =
  "    const directAsin = AMAZON_PRODUCTS[term] && AMAZON_PRODUCTS[term].asin;\n" +
  "    const url = directAsin\n" +
  "      ? `https://www.amazon.co.jp/dp/${directAsin}?tag=${encodeURIComponent(site.associateTag)}`\n" +
  "      : `https://www.amazon.co.jp/s?k=${encodeURIComponent(term)}&tag=${encodeURIComponent(site.associateTag)}`;\n";
if (!code.includes(OLD_LINK_URL)) {
  throw new Error('build.mjs patch: resolveLinks の Amazon URL 行が見つかりません');
}
code = code.replace(OLD_LINK_URL, NEW_LINK_URL);

const OLD_RESOLVE_FN = "function resolveLinks(html) {\n";
const NEW_RESOLVE_FN =
  "const AMAZON_PRODUCTS = (() => {\n" +
  "  const file = path.join(ROOT, 'content/amazon-products.json');\n" +
  "  if (!fs.existsSync(file)) return {};\n" +
  "  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));\n" +
  "  const out = {};\n" +
  "  for (const [term, v] of Object.entries(raw)) {\n" +
  "    if (term.startsWith('//')) continue;\n" +
  "    if (!v || !/^B[0-9A-Z]{9}$|^[0-9]{9}[0-9X]$/.test(v.asin || '')) {\n" +
  "      throw new Error(`content/amazon-products.json: 「${term}」の asin が不正です`);\n" +
  "    }\n" +
  "    out[term] = v;\n" +
  "  }\n" +
  "  return out;\n" +
  "})();\n" +
  "function resolveLinks(html) {\n";
if (code.split(OLD_RESOLVE_FN).length !== 2) {
  throw new Error('build.mjs patch: function resolveLinks が1つに定まりません');
}
code = code.replace(OLD_RESOLVE_FN, NEW_RESOLVE_FN);

// front matter `afbody: none` の記事は、本文の H2 間バナー（機種と無関係な汎用バナー）を出さない。
// 製品カード・判断CTA・左右レールは従来どおり。
const OLD_AFPOOL = "  if (!afPool.length && site.affiliateEnabled) afPool = af.categoryAfPool(a.category);\n";
const NEW_AFPOOL = OLD_AFPOOL + "  if (a.afbody === 'none') afPool = [];\n";
if (code.split(OLD_AFPOOL).length !== 2) {
  throw new Error('build.mjs patch: 本文バナープールの行が見つかりません');
}
code = code.replace(OLD_AFPOOL, NEW_AFPOOL);

// Homepage left+right rails (media 689246). Ads only — no about/category widgets.
const OLD_HOME_PRE = "// ---- トップページ\n\n// 各カテゴリの収益記事（front matter の pillar）。site.json のカテゴリ順に並べる。\nconst pillars = site.categories\n  .map((c) => articles.find((a) => a.category === c.slug && a.pillar))\n  .filter(Boolean);\n\nwriteFile(\n";
const NEW_HOME_PRE = "// ---- トップページ\n\n// 各カテゴリの収益記事（front matter の pillar）。site.json のカテゴリ順に並べる。\nconst pillars = site.categories\n  .map((c) => articles.find((a) => a.category === c.slug && a.pillar))\n  .filter(Boolean);\n\nconst homeSideKeys = site.affiliateEnabled ? af.pickHomeSideKeys() : [];\nconst homeLeftKeys = site.affiliateEnabled ? af.pickHomeLeftKeys(homeSideKeys) : [];\nconst homeSideAdsHtml = af.sideAdsWidget(homeSideKeys);\nconst homeLeftAdsHtml = af.leftAdsWidget(homeLeftKeys);\n\nwriteFile(\n";
const OLD_HOME_SIDE = "    // トップだけサイドバーを外す。\n    // 「このサイトについて」は site.description をそのまま出しており、これは本文の\n    // リード文と**一字一句同じ**だった。「カテゴリー」も本文のカテゴリカードと同じ中身。\n    // つまりトップのサイドバーは全部が本文の複製で、読者に新しい情報が1つも無かった。\n    sidebar: side(''),\n";
const NEW_HOME_SIDE = "    // トップのウィジェット（about/category）は本文複製なので出さない。\n    // 広告レールだけ記事と同じく左右に載せる（media 689246・160×600 L≠R）。\n    sidebarLeft: homeLeftAdsHtml,\n    sidebar: side(homeSideAdsHtml),\n";

if (!code.includes(OLD_HOME_PRE)) {
  throw new Error('build.mjs patch: homepage pillars/writeFile prelude not found');
}
code = code.replace(OLD_HOME_PRE, NEW_HOME_PRE);

if (!code.includes(OLD_HOME_SIDE)) {
  throw new Error("build.mjs patch: homepage empty-sidebar block not found");
}
code = code.replace(OLD_HOME_SIDE, NEW_HOME_SIDE);

// Homepage: kakei-style inline wide banner right after the hero (「広告」badge + 728x90).
// Uses existing media 689246 HTML from content/links.json (moshimo-amazon, p_id 170 / pl 4153).
const OLD_HOME_HERO = "`<h1>${esc(site.tagline)}</h1><p class=\"lead\">${esc(site.description)}</p>` +\n      categoryCards +";
const NEW_HOME_HERO = "`<h1>${esc(site.tagline)}</h1><p class=\"lead\">${esc(site.description)}</p>` +\n      (site.affiliateEnabled && links['moshimo-amazon'] && links['moshimo-amazon'].bannerHtml\n        ? `<aside class=\"af-card af-card--wide af-card--home\"><p class=\"af-card__badge\">広告</p><div class=\"af-card__banner\">${links['moshimo-amazon'].bannerHtml}</div></aside>`\n        : '') +\n      categoryCards +";
if (!code.includes(OLD_HOME_HERO)) {
  throw new Error('build.mjs patch: homepage hero block not found');
}
code = code.replace(OLD_HOME_HERO, NEW_HOME_HERO);

const OLD_CAT_LOOP = "for (const c of site.categories) {\n  const list = byRecent.filter((a) => a.category === c.slug);\n  const url = `${ORIGIN}/${c.slug}/`;\n  const catTrail = [{ path: '/', label: '\u30db\u30fc\u30e0' }, { label: c.name }];\n  const lead = readCategoryLead(c.slug);\n";
const NEW_CAT_LOOP = "for (const c of site.categories) {\n  const list = byRecent.filter((a) => a.category === c.slug);\n  const url = `${ORIGIN}/${c.slug}/`;\n  const catTrail = [{ path: '/', label: '\u30db\u30fc\u30e0' }, { label: c.name }];\n  const lead = readCategoryLead(c.slug);\n  const catSideKeys = site.affiliateEnabled ? af.pickCategorySideKeys(c.slug) : [];\n  const catLeftKeys = site.affiliateEnabled ? af.pickCategoryLeftKeys(c.slug, catSideKeys) : [];\n  const catLeadHtml = lead && site.affiliateEnabled ? af.insertAdsBetweenH2s(lead, af.categoryAfPool(c.slug)) : lead;\n  const catLeadAd = '';\n  const catPr = (catLeadAd || catSideKeys.length || catLeftKeys.length)\n    ? `<p class=\"pr-notice\">${esc(site.prLabel)}</p>`\n    : '';\n";
if (!code.includes(OLD_CAT_LOOP)) {
  throw new Error('build.mjs patch: category loop header not found');
}
code = code.replace(OLD_CAT_LOOP, NEW_CAT_LOOP);

const OLD_CAT_BODY = "      robots: showCategoryNav ? '' : '<meta name=\"robots\" content=\"noindex,follow\">',\n      sidebar: side(\n        aboutWidget + widget('\u65b0\u7740\u8a18\u4e8b', postListHtml(byRecent.slice(0, 5))) + categoryWidget\n      ),\n      content:\n        // \u5c0e\u5165\u6587\u304c\u3042\u308c\u3070\u305d\u308c\u3092\u4f7f\u3046\uff08h1 \u3082\u5c0e\u5165\u6587\u5074\u306b\u7f6e\u304f\uff09\u3002\u7121\u3051\u308c\u3070\u5f93\u6765\u3069\u304a\u308a\u306e\u898b\u51fa\u3057\u3060\u3051\u3002\n        (lead\n          ? `<div class=\"post cat-lead\">${lead}</div>`\n          : `<h1>${esc(c.name)}\u306e\u8a18\u4e8b\u4e00\u89a7</h1>` +\n            `<p class=\"lead\">${esc(c.name)}\u306b\u3064\u3044\u3066\u3001\u30e1\u30fc\u30ab\u30fc\u516c\u5f0f\u306e\u5bf8\u6cd5\u304b\u3089\u8a08\u7b97\u3057\u3066\u6bd4\u3079\u305f\u8a18\u4e8b\u3067\u3059\u3002</p>`) +\n        `<h2 class=\"section-title\">${esc(c.name)}\u306e\u8a18\u4e8b\uff08${list.length}\u672c\uff09</h2>` +\n";
const NEW_CAT_BODY = "      robots: showCategoryNav ? '' : '<meta name=\"robots\" content=\"noindex,follow\">',\n      sidebarLeft: af.leftAdsWidget(catLeftKeys),\n      sidebar: side(\n        af.sideAdsWidget(catSideKeys) +\n        aboutWidget + widget('\u65b0\u7740\u8a18\u4e8b', postListHtml(byRecent.slice(0, 5))) + categoryWidget\n      ),\n      content:\n        catPr +\n        // \u5c0e\u5165\u6587\u304c\u3042\u308c\u3070\u305d\u308c\u3092\u4f7f\u3046\uff08h1 \u3082\u5c0e\u5165\u6587\u5074\u306b\u7f6e\u304f\uff09\u3002\u7121\u3051\u308c\u3070\u5f93\u6765\u3069\u304a\u308a\u306e\u898b\u51fa\u3057\u3060\u3051\u3002\n        (catLeadHtml\n          ? `<div class=\"post cat-lead\">${catLeadHtml}</div>`\n          : `<h1>${esc(c.name)}\u306e\u8a18\u4e8b\u4e00\u89a7</h1>` +\n            `<p class=\"lead\">${esc(c.name)}\u306b\u3064\u3044\u3066\u3001\u30e1\u30fc\u30ab\u30fc\u516c\u5f0f\u306e\u5bf8\u6cd5\u304b\u3089\u8a08\u7b97\u3057\u3066\u6bd4\u3079\u305f\u8a18\u4e8b\u3067\u3059\u3002</p>`) +\n        catLeadAd +\n        `<h2 class=\"section-title\">${esc(c.name)}\u306e\u8a18\u4e8b\uff08${list.length}\u672c\uff09</h2>` +\n";
if (!code.includes(OLD_CAT_BODY)) {
  throw new Error('build.mjs patch: category sidebar/content block not found');
}
code = code.replace(OLD_CAT_BODY, NEW_CAT_BODY);

// 楽天の文字リンクは足さない。公式 table ウィジェットは下の後処理で、
// 冷蔵庫2記事の製品カード直後（カードが無い型番はカード節の末尾）に埋め込む。
// 504px カードを比較表のセルには入れない。linkHtml は一字も改変しない。


// ---- FAQ JSON-LD + 結論直後の Amazon 検索 CTA（share / 関連記事の前）
const OLD_ARTICLE_JSONLD =
  "      jsonLd: JSON.stringify([\n" +
  "        {\n" +
  "          '@context': 'https://schema.org',\n" +
  "          '@type': 'Article',\n" +
  "          headline: a.title,\n" +
  "          description: a.description,\n" +
  "          image: ORIGIN + (a.ogImage || a.eyecatch || site.defaultOgImage),\n" +
  "          datePublished: a.published,\n" +
  "          dateModified: a.updated,\n" +
  "          articleSection: cname,\n" +
  "          inLanguage: site.lang,\n" +
  "          mainEntityOfPage: { '@type': 'WebPage', '@id': a.url },\n" +
  "          // 誰が書いたか。数値を自分で計算して出すサイトなので、書き手を明示する\n" +
  "          author: { '@type': 'Person', name: site.author, url: `${ORIGIN}/about/` },\n" +
  "          publisher: { '@type': 'Organization', name: site.name },\n" +
  "        },\n" +
  "        breadcrumbLd(trail),\n" +
  "      ]),\n";

const NEW_ARTICLE_JSONLD =
  "      jsonLd: JSON.stringify([\n" +
  "        {\n" +
  "          '@context': 'https://schema.org',\n" +
  "          '@type': 'Article',\n" +
  "          headline: a.title,\n" +
  "          description: a.description,\n" +
  "          image: ORIGIN + (a.ogImage || a.eyecatch || site.defaultOgImage),\n" +
  "          datePublished: a.published,\n" +
  "          dateModified: a.updated,\n" +
  "          articleSection: cname,\n" +
  "          inLanguage: site.lang,\n" +
  "          mainEntityOfPage: { '@type': 'WebPage', '@id': a.url },\n" +
  "          // 誰が書いたか。数値を自分で計算して出すサイトなので、書き手を明示する\n" +
  "          author: { '@type': 'Person', name: site.author, url: `${ORIGIN}/about/` },\n" +
  "          publisher: { '@type': 'Organization', name: site.name },\n" +
  "        },\n" +
  "        breadcrumbLd(trail),\n" +
  "        ...((() => {\n" +
  "          if (!a.faq) return [];\n" +
  "          let items;\n" +
  "          try { items = JSON.parse(a.faq); } catch { return []; }\n" +
  "          if (!Array.isArray(items) || !items.length) return [];\n" +
  "          return [{\n" +
  "            '@context': 'https://schema.org',\n" +
  "            '@type': 'FAQPage',\n" +
  "            mainEntity: items.map((it) => ({\n" +
  "              '@type': 'Question',\n" +
  "              name: it.q,\n" +
  "              acceptedAnswer: { '@type': 'Answer', text: it.a },\n" +
  "            })),\n" +
  "          }];\n" +
  "        })()),\n" +
  "      ]),\n";

if (!code.includes(OLD_ARTICLE_JSONLD)) {
  throw new Error('build.mjs patch: article jsonLd block not found');
}
code = code.replace(OLD_ARTICLE_JSONLD, NEW_ARTICLE_JSONLD);

const OLD_SHARE = "        html +\n        shareButtons(a.title, a.url) +\n";
const NEW_SHARE = "        html +\n        decisionCtaHtml(a.category) +\n        shareButtons(a.title, a.url) +\n";
if (!code.includes(OLD_SHARE)) {
  throw new Error('build.mjs patch: shareButtons join not found');
}
code = code.replace(OLD_SHARE, NEW_SHARE);

const OLD_SHARE_FN = "function shareButtons(title, url) {\n";
const NEW_SHARE_FN =
  "function decisionCtaHtml(category) {\n" +
  "  if (!site.affiliateEnabled || !category) return '';\n" +
  "  const preferred = {\n" +
  "    coolerbox: 'amazon-coolerbox',\n" +
  "    'cabin-bag': 'amazon-suitcase-cabin',\n" +
  "    fridge: 'amazon-fridge',\n" +
  "    'cassette-konro': 'amazon-cassette-stove',\n" +
  "    kyatatsu: 'amazon-ladder',\n" +
  "    curtain: 'amazon-curtain',\n" +
  "    'baby-gate': 'amazon-baby-gate',\n" +
  "    'tire-chain': 'amazon-tire-chain',\n" +
  "    dishwasher: 'amazon-dishwasher',\n" +
  "    'monitor-arm': 'amazon-monitor-arm',\n" +
  "  };\n" +
  "  const keys = Object.keys(links).filter((key) => {\n" +
  "    if (key.startsWith('//')) return false;\n" +
  "    const e = links[key];\n" +
  "    if (!e || typeof e !== 'object') return false;\n" +
  "    if (!Array.isArray(e.categories) || !e.categories.includes(category)) return false;\n" +
  "    if (typeof e.url !== 'string') return false;\n" +
  "    return e.url.includes('amazon.co.jp') && e.url.includes('tag=sunpou-22');\n" +
  "  });\n" +
  "  const pref = preferred[category];\n" +
  "  keys.sort((a, b) => {\n" +
  "    if (pref && a === pref) return -1;\n" +
  "    if (pref && b === pref) return 1;\n" +
  "    return String(links[a].label || '').length - String(links[b].label || '').length;\n" +
  "  });\n" +
  "  if (!keys.length) return '';\n" +
  "  const e = links[keys[0]];\n" +
  "  return (\n" +
  "    `<aside class=\"decision-cta\">` +\n" +
  "    `<p class=\"decision-cta__lead\">寸法が合った候補を、Amazonで在庫と価格を確認</p>` +\n" +
  "    `<p class=\"decision-cta__go\"><a class=\"buy\" href=\"${esc(e.url)}\" rel=\"nofollow sponsored noopener\" target=\"_blank\">${esc(e.label || 'Amazonで探す')}</a></p>` +\n" +
  "    `</aside>`\n" +
  "  );\n" +
  "}\n" +
  "\n" +
  "function shareButtons(title, url) {\n";
if (!code.includes(OLD_SHARE_FN)) {
  throw new Error('build.mjs patch: shareButtons function not found');
}
code = code.replace(OLD_SHARE_FN, NEW_SHARE_FN);


// 関連記事の埋め方（記事ページ・カテゴリページ）。related-links.mjs を参照。
const { patchRelated } = await import('./related-links.mjs');
code = patchRelated(code);

// Amazon 紹介プログラム（Audible / Music Unlimited）の文字ブロック。front matter `bounty:`。bounty-blocks.mjs を参照。
const { patchBounty } = await import('./bounty-blocks.mjs');
code = patchBounty(code);

const runPath = path.join(ROOT, '.build.stitched.mjs');
fs.writeFileSync(runPath, code);
await import(pathToFileURL(runPath).href + '?t=' + Date.now());

// 生成HTMLへ公式ウィジェットを後挿入する。inflate 側の resolveLinks は Amazon のまま。
const RAKUTEN_ARTICLES = [
  {
    slug: 'fridge/delivery-path-fit',
    md: 'fridge-delivery-path-fit.md',
  },
  {
    slug: 'fridge/install-clearance-outer-dims',
    md: 'fridge-install-clearance-outer-dims.md',
  },
  {
    slug: 'fridge/side-top-clearance-door-swing',
    md: 'fridge-side-top-clearance-door-swing.md',
  },
];

function rakutenModelInText(model, text) {
  const escaped = model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`).test(text);
}

function wrapRakutenWidget(linkHtml) {
  // 外側のラッパーだけ。linkHtml は前後に足すだけで、中身は結合しない。
  return '<div class="rakuten-widget">' + linkHtml + '</div>';
}

function insertRakutenWidgets(html, md, slug, products) {
  const models = Object.keys(products).filter((key) => key && !key.startsWith('//'));
  for (const model of models) {
    const entry = products[model];
    const linkHtml = entry && entry.linkHtml;
    if (typeof linkHtml !== 'string' || !linkHtml.startsWith('<table') || !linkHtml.endsWith('</table>')) {
      throw new Error(`楽天 linkHtml が公式 table ウィジェットではありません: ${model}`);
    }
    if (!linkHtml.includes('hb.afl.rakuten.co.jp')) {
      throw new Error(`楽天 linkHtml に hb.afl がありません: ${model}`);
    }
  }
  const used = new Set();
  const parts = html.split(/(<aside class="pcard">[\s\S]*?<\/aside>)/);
  let out = '';
  let restAt = null;
  for (const part of parts) {
    if (!part.startsWith('<aside class="pcard">')) {
      out += part;
      continue;
    }
    const nameMatch = part.match(/<p class="pcard__name">([\s\S]*?)<\/p>/);
    const name = nameMatch ? nameMatch[1].replace(/<[^>]+>/g, '') : '';
    const hits = models.filter((model) => rakutenModelInText(model, name));
    if (hits.length > 1) {
      throw new Error(`${slug}: 製品カードに楽天型番が複数一致しました: ${name} → ${hits.join(', ')}`);
    }
    out += part;
    if (hits.length === 1) {
      if (used.has(hits[0])) {
        throw new Error(`${slug}: 型番 ${hits[0]} のウィジェットを2回置こうとしました`);
      }
      used.add(hits[0]);
      out += '\n' + wrapRakutenWidget(products[hits[0]].linkHtml);
    }
    restAt = out.length;
  }
  const rest = models
    .filter((model) => !used.has(model) && rakutenModelInText(model, md))
    .sort((a, b) => md.indexOf(a) - md.indexOf(b));
  if (rest.length) {
    const chunk = '\n' + rest.map((model) => {
      used.add(model);
      return wrapRakutenWidget(products[model].linkHtml);
    }).join('\n');
    if (restAt == null) {
      const tableEnd = out.indexOf('</table></div>');
      if (tableEnd < 0) throw new Error(`${slug}: カードも比較表も無く、楽天ウィジェットを置けません`);
      const at = tableEnd + '</table></div>'.length;
      out = out.slice(0, at) + chunk + out.slice(at);
    } else {
      out = out.slice(0, restAt) + chunk + out.slice(restAt);
    }
  }
  for (const model of models) {
    const inArticle = rakutenModelInText(model, md);
    const count = out.split(products[model].linkHtml).length - 1;
    if (inArticle && count !== 1) {
      throw new Error(`${slug}: 楽天ウィジェット ${model} が ${count} 回です（1回であるべき）`);
    }
    if (!inArticle && count !== 0) {
      throw new Error(`${slug}: 本文に無い型番 ${model} のウィジェットが ${count} 回あります`);
    }
    const at = out.indexOf(products[model].linkHtml);
    if (at >= 0) {
      const before = out.slice(0, at);
      const open = before.lastIndexOf('<div class="table-wrap">');
      const close = before.lastIndexOf('</table></div>');
      if (open >= 0 && open > close) {
        throw new Error(`${slug}: 楽天ウィジェット ${model} が比較表の中に入っています`);
      }
    }
  }
  if (out.includes('>楽天で見る<') || out.includes('buy--rakuten')) {
    throw new Error(`${slug}: 文字リンク「楽天で見る」が残っています`);
  }
  return out;
}

function embedRakutenWidgets() {
  const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/rakuten-products.json'), 'utf8'));
  const dist = path.join(ROOT, 'dist');
  for (const article of RAKUTEN_ARTICLES) {
    const htmlPath = path.join(dist, article.slug, 'index.html');
    const mdPath = path.join(ROOT, 'content/articles', article.md);
    const html = fs.readFileSync(htmlPath, 'utf8');
    const md = fs.readFileSync(mdPath, 'utf8');
    const next = insertRakutenWidgets(html, md, article.slug, products);
    if (!next.includes('tag=sunpou-22')) {
      throw new Error(`${article.slug}: Amazon tag=sunpou-22 が消えました`);
    }
    fs.writeFileSync(htmlPath, next);
  }
  // 冷蔵庫2記事以外に公式ウィジェットも文字リンクも出さない。
  const allow = new Set(RAKUTEN_ARTICLES.map((a) => path.join(dist, a.slug, 'index.html')));
  const stack = [dist];
  while (stack.length) {
    const dir = stack.pop();
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) {
        stack.push(full);
        continue;
      }
      if (!name.endsWith('.html') || allow.has(full)) continue;
      const html = fs.readFileSync(full, 'utf8');
      if (html.includes('hb.afl.rakuten.co.jp') || html.includes('>楽天で見る<') || html.includes('buy--rakuten')) {
        throw new Error(`冷蔵庫以外に楽天リンクがあります: ${full}`);
      }
    }
  }
}

embedRakutenWidgets();

// 画像の転送量を減らす後処理（一覧サムネの差し替え・ヒーローの fetchpriority）。
await import('./img-cards.mjs');

// 案A（モダン図鑑・即検索型）。記事本文・URL・SEO は触らず、骨格と検索索引だけ載せる。
await import('./ui-plan-a.mjs');

// 期間限定キャンペーン（content/campaigns.json）。終了済みは出さない。
// トップはカテゴリ格子・用途チップの直下。記事は本文カラムの末尾。左右レールには置かない。
const { embedCampaigns } = await import('./campaigns.mjs');
embedCampaigns(path.join(ROOT, 'dist'));
