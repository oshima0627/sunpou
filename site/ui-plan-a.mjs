/**
 * 案A（モダン図鑑・即検索型）の見た目を、ビルド済み HTML に載せる後処理。
 * 記事 Markdown・URL・front matter・SEO メタは触らない。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = import.meta.dirname;
const DIST = path.join(ROOT, 'dist');

const FEATURED_CATS = [
  'fridge',
  'washer',
  'coolerbox',
  'cabin-bag',
  'kyatatsu',
  'cassette-konro',
  'baby-gate',
  'monitor-arm',
];

const USE_CHIPS = [
  { href: '/fridge/delivery-path-fit/', label: '搬入できるサイズを知りたい' },
  { href: '/washer/', label: '洗濯機の寸法で探す' },
  { href: '/washer/drum-waterproof-pan-fit/', label: '洗濯機の防水パン' },
  { href: '/washer/faucet-height-fit/', label: '洗濯機の水栓高さ' },
  { href: '/fridge/replace-outer-delta/', label: '冷蔵庫の買い替え寸法' },
  { href: '/cabin-bag/airline-fit-outer-dims/', label: '機内持ち込みの外寸' },
  { href: '/coolerbox/erabikata/', label: 'クーラーボックスの内寸' },
  { href: '/monitor-arm/desk-thickness-clamp-fit/', label: 'デスクに合うモニターアーム' },
];

const ICONS = {
  fridge:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="6" width="20" height="36" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 20h20" stroke="currentColor" stroke-width="2"/><path d="M30 12v4M30 26v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  washer:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="8" width="28" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="24" cy="26" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 14h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  coolerbox:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="16" width="32" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16v-4h16v4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 24h32" stroke="currentColor" stroke-width="2"/></svg>',
  'cabin-bag':
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="14" width="20" height="26" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 14v-4h8v4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 22v10" stroke="currentColor" stroke-width="2"/></svg>',
  kyatatsu:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 40 22 8h4L32 40" fill="none" stroke="currentColor" stroke-width="2"/><path d="M18 28h12M17 34h14" stroke="currentColor" stroke-width="2"/></svg>',
  'cassette-konro':
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="18" width="32" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="24" cy="26" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 18v-4h6" stroke="currentColor" stroke-width="2"/></svg>',
  'baby-gate':
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 12v28M38 12v28" stroke="currentColor" stroke-width="2"/><path d="M10 16h28M10 24h28M10 32h28" stroke="currentColor" stroke-width="2"/></svg>',
  'monitor-arm':
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="10" width="28" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 28v6M16 38h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  default:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="10" width="28" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 24h16M24 16v16" stroke="currentColor" stroke-width="2"/></svg>',
};

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseFrontMatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) throw new Error('front matter がありません');
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const i = line.indexOf(':');
    if (i < 0) continue;
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: raw.slice(m[0].length) };
}

function stripMd(s) {
  return String(s)
    .replace(/\[\[LINK:[^\]]+\]\]/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/[`*_>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function readArticles(site) {
  const dir = path.join(ROOT, 'content/articles');
  const catName = Object.fromEntries(site.categories.map((c) => [c.slug, c.name]));
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const { meta, body } = parseFrontMatter(fs.readFileSync(path.join(dir, file), 'utf8'));
      const slug = meta.slug.replace(/^\/|\/$/g, '');
      return {
        ...meta,
        file,
        slug,
        body,
        url: `/${slug}/`,
        categoryName: catName[meta.category] || meta.category,
      };
    });
}

function walkHtml(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walkHtml(full, out);
    else if (name.endsWith('.html')) out.push(full);
  }
  return out;
}

function extractLead(article) {
  const quote = article.body.match(/^> .+(?:\n> .+)*/m);
  if (quote) {
    return stripMd(quote[0].replace(/^> ?/gm, ''));
  }
  const conclusion = article.body.match(/^## 結論：(.+)$/m);
  if (conclusion) return `${conclusion[1]}。${article.description}`;
  return article.description;
}

function extractConclusionTitle(article) {
  const conclusion = article.body.match(/^## 結論：(.+)$/m);
  if (conclusion) return conclusion[1];
  const quick = article.body.match(/^## (.+)$/m);
  if (quick) return quick[1];
  return 'この記事の要点';
}

function iconFor(slug) {
  return ICONS[slug] || ICONS.default;
}

function articleCard(a) {
  return (
    `<li><a class="article-list__link" href="${esc(a.url)}">` +
    `<span class="article-list__body">` +
    `<span class="article-list__cat">${esc(a.categoryName)}</span>` +
    `<span class="article-list__title">${esc(a.title)}</span>` +
    `<span class="article-list__desc">${esc(a.description)}</span>` +
    `<time datetime="${esc(a.published)}">${esc(a.published)}</time>` +
    `</span></a></li>`
  );
}

function renderHome(site, articles) {
  const byRecent = [...articles].sort((a, b) =>
    a.published === b.published ? (a.slug < b.slug ? -1 : 1) : a.published < b.published ? 1 : -1,
  );
  const featured = byRecent.slice(0, 8);
  const rest = byRecent.slice(8);
  const counts = Object.fromEntries(
    site.categories.map((c) => [c.slug, articles.filter((a) => a.category === c.slug).length]),
  );
  const featuredCats = FEATURED_CATS.map((slug) => site.categories.find((c) => c.slug === slug)).filter(Boolean);
  const restCats = site.categories.filter((c) => !FEATURED_CATS.includes(c.slug));

  const catTile = (c) =>
    `<a class="cat-tile" href="/${esc(c.slug)}/">` +
    `<span class="cat-tile__icon">${iconFor(c.slug)}</span>` +
    `<span class="cat-tile__name">${esc(c.name)}</span>` +
    `<span class="cat-tile__count">${counts[c.slug] || 0}記事</span>` +
    `</a>`;

  return (
    `<section class="hero">` +
    `<h1>${esc(site.tagline)}</h1>` +
    `<p class="hero__lead">${esc(site.description)}</p>` +
    `<form class="hero-search" action="/" method="get" role="search" data-search-form>` +
    `<label class="visually-hidden" for="home-q">サイト内検索</label>` +
    `<input id="home-q" name="q" type="search" placeholder="例）冷蔵庫 幅700 など寸法で検索" autocomplete="off" data-search-input>` +
    `<button type="submit">検索</button>` +
    `</form>` +
    `<p class="hero__note">計算値はメーカー公表寸法からの算出です。実測ではありません。未確認の条件は記事中で未検証と書いています。</p>` +
    `</section>` +
    `<section class="home-block">` +
    `<h2 class="home-block__title">カテゴリーから探す</h2>` +
    `<nav class="cat-grid" aria-label="主なカテゴリー">${featuredCats.map(catTile).join('')}</nav>` +
    `<details class="cat-more">` +
    `<summary>残りのカテゴリーを見る（${restCats.length}）</summary>` +
    `<nav class="cat-grid cat-grid--rest" aria-label="残りのカテゴリー">${restCats.map(catTile).join('')}</nav>` +
    `</details>` +
    `</section>` +
    `<section class="home-block">` +
    `<h2 class="home-block__title">用途から逆引き</h2>` +
    `<nav class="use-chips" aria-label="用途から逆引き">` +
    USE_CHIPS.map((chip) => `<a class="use-chip" href="${esc(chip.href)}">${esc(chip.label)}</a>`).join('') +
    `</nav>` +
    `</section>` +
    `<!--campaign-slot-->` +
    `<section class="home-block">` +
    `<h2 class="home-block__title">新着記事</h2>` +
    `<ul class="article-list article-list--compact">${featured.map(articleCard).join('')}</ul>` +
    (rest.length
      ? `<details class="article-more"><summary>すべての記事を見る（${articles.length}）</summary>` +
        `<ul class="article-list article-list--compact">${rest.map(articleCard).join('')}</ul></details>`
      : '') +
    `</section>` +
    `<p class="home-policy">掲載している寸法はメーカー公式の公表値です。価格・在庫・Amazonの商品画像は扱いません。</p>`
  );
}

function writeSearchIndex(articles) {
  const index = articles.map((a) => ({
    title: a.title,
    description: a.description,
    category: a.categoryName,
    slug: a.slug,
    url: a.url,
    keywords: stripMd(a.body).slice(0, 1800),
  }));
  fs.writeFileSync(path.join(DIST, 'search-index.json'), JSON.stringify(index));
}

function stripTags(html) {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function verdictHtml(article) {
  const title = extractConclusionTitle(article);
  const lead = extractLead(article);
  return (
    `<aside class="verdict" aria-label="結論">` +
    `<p class="verdict__kicker">結論</p>` +
    `<p class="verdict__title">${esc(title)}</p>` +
    `<p class="verdict__lead">${esc(lead)}</p>` +
    `<p class="verdict__note">数字はメーカー公表値と、そこからの当サイトの計算です。実測ではありません。</p>` +
    `</aside>`
  );
}

function badgeClass(text) {
  const t = stripTags(text);
  if (/入らない|不可/.test(t) || t === '出る' || t === '×') return 'fit-badge fit-badge--ng';
  if (/条件/.test(t)) return 'fit-badge fit-badge--cond';
  if (/入る|不要|足りる|置ける/.test(t) || t === '○') return 'fit-badge fit-badge--ok';
  return '';
}

function parseTable(tableHtml) {
  const headers = [...tableHtml.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1]);
  const rows = [...tableHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)]
    .map((m) => [...m[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => c[1]))
    .filter((cells) => cells.length);
  if (headers.length < 3 || rows.length < 3) return null;
  const bodyRows = rows.filter((cells, i) => !(i === 0 && /<th[\s>]/.test(tableHtml) && cells.length === headers.length));
  const dataRows = rows.slice(1);
  if (dataRows.length < 2) return null;
  const firstHead = stripTags(headers[0] || '');
  const looksProduct = /製品|機種|型番|新型|商品|候補|名前/.test(firstHead);
  const firstColBuy = dataRows.some((r) => /<a class="buy"/.test(r[0] || ''));
  if (!looksProduct && !firstColBuy) return null;
  return { headers, dataRows };
}

function fitCardsHtml(parsed) {
  const cards = parsed.dataRows
    .map((cells) => {
      const name = cells[0] || '';
      const specs = parsed.headers
        .slice(1)
        .map((h, i) => {
          const value = cells[i + 1] || '';
          if (!stripTags(h) && !stripTags(value)) return '';
          const badge = badgeClass(value);
          const shown = badge
            ? `<span class="${badge}">${stripTags(value)}</span>`
            : value;
          return `<div class="fit-card__spec"><dt>${stripTags(h)}</dt><dd>${shown}</dd></div>`;
        })
        .join('');
      const buy = (cells.join(' ').match(/<a class="buy"[^>]*>[\s\S]*?<\/a>/) || [])[0] || '';
      const nameHasBuy = /class="buy"/.test(name);
      return (
        `<div class="fit-card">` +
        `<p class="fit-card__name">${name}</p>` +
        `<dl class="fit-card__specs">${specs}</dl>` +
        (buy && !nameHasBuy ? `<p class="fit-card__go">${buy}</p>` : '') +
        `</div>`
      );
    })
    .join('');
  return `<div class="fit-cards">${cards}</div>`;
}

function enhanceTables(html) {
  return html.replace(/<div class="table-wrap">\s*<table>([\s\S]*?)<\/table>\s*<\/div>/g, (whole, inner) => {
    if (whole.includes('rakuten-widget')) return whole;
    const headers = [...inner.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map((m) => stripTags(m[1]));
    const parsed = parseTable(`<table>${inner}</table>`);
    let labeled = inner;
    if (headers.length) {
      labeled = inner.replace(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g, (tr, rowInner) => {
        if (tr.includes('<th')) return tr;
        let i = 0;
        const next = rowInner.replace(/<td\b([^>]*)>/g, (td, attrs) => {
          const label = headers[i] || '';
          i += 1;
          if (/\bdata-label=/.test(attrs)) return td;
          return `<td${attrs} data-label="${esc(label)}">`;
        });
        return tr.replace(rowInner, next);
      });
    }
    const cards = parsed ? fitCardsHtml(parsed) : '';
    const cls = parsed ? 'table-wrap table-wrap--fit' : 'table-wrap';
    return `<div class="${cls}"><table>${labeled}</table></div>${cards}`;
  });
}

function enhanceArticle(html, article) {
  if (!html.includes('<article class="post">')) return html;
  let next = html;
  if (!next.includes('class="verdict"')) {
    const verdict = verdictHtml(article);
    const pr = next.match(/<p class="pr-notice[^"]*">[\s\S]*?<\/p>/);
    if (pr) next = next.replace(pr[0], '');
    const eye = next.match(/<(?:figure|p) class="eyecatch"[\s\S]*?<\/(?:figure|p)>/);
    if (eye) next = next.replace(eye[0], '');
    const block = `${pr ? pr[0] + '\n' : ''}${verdict}\n${eye ? eye[0] : ''}`;
    next = next.replace(/(<p class="dates">[\s\S]*?<\/p>)/, `$1\n${block}`);
  }
  next = next.replace(
    /<nav class="toc toc--inline">([\s\S]*?)<\/nav>/,
    '<details class="toc-fold"><summary>目次を開く</summary><nav class="toc toc--inline">$1</nav></details>',
  );
  next = enhanceTables(next);
  next = next.replace(/<aside class="l-rail">[\s\S]*?<\/aside>/, '<aside class="l-rail"></aside>');
  next = next.replace(
    /<div class="widget"><p class="widget__title">このサイトについて<\/p>[\s\S]*?<\/div>/,
    '',
  );
  if (!next.includes('class="is-article"')) {
    next = next.replace('<body>', '<body class="is-article">');
  }
  return next;
}

function enhanceHome(html, site, articles) {
  let next = html.replace('<body>', '<body class="is-home">');
  next = next.replace(/<aside class="l-rail">[\s\S]*?<\/aside>/, '<aside class="l-rail"></aside>');
  next = next.replace(/<aside class="l-side">[\s\S]*?<\/aside>/, '');
  next = next.replace(
    /<main class="l-main">[\s\S]*?<\/main>/,
    `<main class="l-main">\n${renderHome(site, articles)}\n</main>`,
  );
  return next;
}

function enhanceGeneric(html) {
  let next = html.replace(/<aside class="l-rail">[\s\S]*?<\/aside>/, '<aside class="l-rail"></aside>');
  if (next.includes('property="og:type" content="article"')) return next;
  if (!next.includes('class="is-page"') && !next.includes('class="is-home"') && !next.includes('class="is-article"')) {
    next = next.replace('<body>', '<body class="is-page">');
  }
  return next;
}

export function applyPlanA() {
  const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/site.json'), 'utf8'));
  const articles = readArticles(site);
  const bySlug = Object.fromEntries(articles.map((a) => [a.slug, a]));
  writeSearchIndex(articles);

  const home = path.join(DIST, 'index.html');
  for (const file of walkHtml(DIST)) {
    let html = fs.readFileSync(file, 'utf8');
    if (file === home) {
      html = enhanceHome(html, site, articles);
    } else if (html.includes('property="og:type" content="article"')) {
      const rel = path.relative(DIST, path.dirname(file)).replace(/\\/g, '/');
      const article = bySlug[rel];
      if (!article) throw new Error(`plan-a: 記事データがありません: ${rel}`);
      html = enhanceArticle(html, article);
    } else {
      html = enhanceGeneric(html);
      html = enhanceTables(html);
    }
    fs.writeFileSync(file, html);
  }
  console.log(`plan-a: トップと記事 ${articles.length} 本に案Aの骨格を載せ、検索索引を書きました`);
}

applyPlanA();
