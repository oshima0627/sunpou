# HANDOFF

最終更新: **2026-12-24**（記事57 `/camp-mat/cargo-fit/` を PR #84 で main に入れた。本番は HTTP 200。車中泊マット12機種の使用時サイズを、後席を倒した荷室に当てた。記事58本。最新は記事57。§2の測定は 2026-09-07 のまま）（このファイルだけ読めば再開できる状態を保つ。**継ぎ足さず書き直す。履歴は git log。**）

---

## 1. いま何をしているのか

Amazon の商品比較サイト「**寸法帳**」の運営。
**カタログに書かれていない寸法**を、メーカー公表値から計算して答える記事を積んでいる。

| | |
|---|---|
| 公開URL | **https://sunpou.nexeed-lab.com/** |
| リポジトリ | `github.com/oshima0627/sunpou`（**`main` が本番**。push すると Cloudflare Workers Builds がデプロイ） |
| ソース | `site/`（Root directory は `/site`） |
| 記事 | **58本**。最新は **記事57 `/camp-mat/cargo-fit/`（2026-12-24）** |
| 運営者 | 大島 直孝 / info@nexeed-lab.com |
| X | **@sunpou_lab** |

### いまの作業

木曜分のアウトドア記事。PR #84 は 2026-12-24 に main へマージ済み（`1a9fd38`）。本番 `https://sunpou.nexeed-lab.com/camp-mat/cargo-fit/` は HTTP 200。アイキャッチ、Audible / Music Unlimited の紹介ブロック、Amazon リンクの `tag=sunpou-22` を確認した。新カテゴリ「車中泊マット」。

- 12機種。シエンタ2列の最大2045mm×幅1265mmで両方収まるのは7機種
- フロント最後端の最小1785mmでは0機種。いちばん短い1800mmでも15mm出る
- 長さ2080mmは最大2045mmから35mm出る。幅1280mmは幅1265mmから15mm出る
- ヤリスの両側前倒し最小1316mmでは、1800mmが484mm出る
- Amazon直リンクは 2000036153（B07YWYC5RF）と TM-088（B0F5WW8WTS）
- 収納サイズの荷室と、ローテーブル×ツーバーナーは見送り
- キャンペーン枠・PRカード・サイドレールは変えていない

### 期間限定キャンペーン

データは `site/content/campaigns.json`。`endAt` を過ぎた枠だけ消える。

| id | 終了 | リンク |
|---|---|---|
| `kindle-bfcm-2026` | **2026-12-07T23:59:59+09:00** | 終了済み。表示はサイト側が落とす |
| `audible-premium-2026` | **2026-12-23T23:59:59+09:00** | 終了済み。表示はサイト側が落とす |
| `music-unlimited-2026` | **2027-01-11T23:59:59+09:00** | `https://www.amazon.co.jp/music/unlimited/?tag=sunpou-22` |
| `impress-yearend-sale-2-2026` | **2026-12-27T23:59:59+09:00** | `https://www.amazon.co.jp/b?node=223982038051&tag=sunpou-22` |
| `shueisha-dashx-12th-2026` | **2027-01-04T23:59:59+09:00** | `https://www.amazon.co.jp/b?node=224657415051&tag=sunpou-22` |

Kindle の開始日、Music Unlimited の年と時刻は **未検証**。

## 2. 測定は 2026-09-07 が最新

`docs/measurement-2026-09-07.md`。**次は `/measure`。** アソシエイト審査の期限は **2027-02-21**。

## 3. 次にやること

1. **測定**（`/measure`）
2. 記事57の次候補: 収納サイズの荷室、ローテーブル×ツーバーナー、フィットの両側倒しの荷室長が公式に出るか

## 4. 判断待ち

| # | 内容 |
|---|---|
| 1 | Amazonbot を許可のまま維持するか |
| 2 | 審査期限（2027-02-21）に販売3件が届かないときの扱い |

## 5. 踏みやすい罠

- 数値と引用は curl かブラウザで取り、検索要約を信じない
- 日本語の太字は、閉じの `**` を約物の直後に置いて後ろに文字を続けない
- 図版の正は `tools/figures/figures.py`。PNG を直接いじらない
- 価格・在庫・Amazon商品画像は使わない
- 計算値を「実測」と書かない。未確認は `未検証`
- 原稿の正は `site/content/articles/`
- `site/public/` を直しても、配信は `node site/build.mjs` の `dist/`
- 案Aの見た目は `site/ui-plan-a.mjs` がビルド後に載せる。記事本文は書き換えない
- ASIN は商品ページを開いて型番と寸法が一致したものだけ `site/content/amazon-products.json` に載せる。トラッキングIDは `sunpou-22`
- 記事の PR カードは最初の `class="buy"` より前に置かない。置くと `check-link-position.py` の 20% を超える記事が出る
- キャンペーンの highlight で支払い額と特典額を `＋` で並べない。特典は `（〜付き）` と書く
- 図版の配列名は記事ごとに分ける。`MAT_BARS` はテント記事が使っている

```bash
cd site && npm run build && npm test
python3 tools/check-link-position.py
```

## 6. 地図

| ファイル | 中身 |
|---|---|
| `site/campaigns.mjs` | PRカードの描画と、トップ・記事への分散差し込み |
| `site/content/campaigns.json` | 期間限定キャンペーン。`highlight` / `ctaLabel` は任意 |
| `site/ui-plan-a.mjs` | 案Aのトップ・結論カード・製品カード・検索索引 |
| `site/public/plan-a.css` | 案Aの見た目 |
| `site/public/search.js` | サイト内検索 |
| `docs/article-57-camp-mat-cargo-fit.md` | 最新記事の出典・検算・未検証 |
| `specs/article-contract.md` | 公開の二値基準 |
| `site/README.md` | 実装とキャンペーンの手順 |
