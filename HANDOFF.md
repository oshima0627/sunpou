# HANDOFF

最終更新: **2026-12-22**（案AのUI改修をブランチ `cursor/plan-a-ui-redesign-4ddb` に載せた。**main へは未マージ。** 記事57本。最新は記事56 `/washer/faucet-height-fit/`。§2の測定は 2026-09-07 のまま）（このファイルだけ読めば再開できる状態を保つ。**継ぎ足さず書き直す。履歴は git log。**）

---

## 1. いま何をしているのか

Amazon の商品比較サイト「**寸法帳**」の運営。
**カタログに書かれていない寸法**を、メーカー公表値から計算して答える記事を積んでいる。

| | |
|---|---|
| 公開URL | **https://sunpou.nexeed-lab.com/** |
| リポジトリ | `github.com/oshima0627/sunpou`（**`main` が本番**。push すると Cloudflare Workers Builds がデプロイ） |
| ソース | `site/`（Root directory は `/site`） |
| 記事 | **57本**。最新は **記事56 `/washer/faucet-height-fit/`（2026-12-21）** |
| 運営者 | 大島 直孝 / info@nexeed-lab.com |
| X | **@sunpou_lab** |

### いまの作業

案A（モダン図鑑・即検索型）のUI改修。ブランチは `cursor/plan-a-ui-redesign-4ddb`。**main へのマージはしていない。**

- トップは大きな検索、カテゴリ格子（主要8＋残り10）、用途チップ、キャンペーン帯、新着8件＋展開
- 記事はタイトル直下に結論カード。スマホでは寸法比較表を製品カードへ切り替え
- 記事 Markdown・URL・front matter・SEO は触っていない
- もしもは media 689246 のまま。687816 は使っていない
- 左レール（160×600）は外した。記事の右サイドバー（目次と広告）は残した
- トップの左右レールとヒーロー直下の横長バナーは外した

### 期間限定キャンペーン

データは `site/content/campaigns.json`。`endAt` を過ぎた枠だけ消える。トップはカテゴリ格子・用途チップの直下。

| id | 終了 | リンク |
|---|---|---|
| `kindle-bfcm-2026` | **2026-12-07T23:59:59+09:00** | 終了済み。表示はサイト側が落とす |
| `audible-premium-2026` | **2026-12-23T23:59:59+09:00** | Audible の Amazon URL |
| `music-unlimited-2026` | **2027-01-11T23:59:59+09:00** | `https://www.amazon.co.jp/music/unlimited/?tag=sunpou-22` |
| `impress-yearend-sale-2-2026` | **2026-12-27T23:59:59+09:00** | `https://www.amazon.co.jp/b?node=223982038051&tag=sunpou-22` |
| `shueisha-dashx-12th-2026` | **2027-01-04T23:59:59+09:00** | `https://www.amazon.co.jp/b?node=224657415051&tag=sunpou-22` |

Kindle の開始日、Music Unlimited の年と時刻は **未検証**。

## 2. 測定は 2026-09-07 が最新

`docs/measurement-2026-09-07.md`。**次は `/measure`。** アソシエイト審査の期限は **2027-02-21**。

## 3. 次にやること

1. 案AのPRを確認する。問題なければ本人が main へ入れる
2. **測定**（`/measure`）
3. 記事56の次候補は従来どおり（手掛けの出幅／ES-GE5K の設置幅640mm など）

## 4. 判断待ち

| # | 内容 |
|---|---|
| 1 | Amazonbot を許可のまま維持するか |
| 2 | 案AのPRを main に入れるか |
| 3 | 審査期限（2027-02-21）に販売3件が届かないときの扱い |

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

```bash
cd site && npm run build && npm test
python3 tools/check-link-position.py
```

## 6. 地図

| ファイル | 中身 |
|---|---|
| `site/ui-plan-a.mjs` | 案Aのトップ・結論カード・製品カード・検索索引 |
| `site/public/plan-a.css` | 案Aの見た目 |
| `site/public/search.js` | サイト内検索 |
| `docs/article-56-washer-faucet-height-fit.md` | 最新記事の出典・検算・未検証 |
| `specs/article-contract.md` | 公開の二値基準 |
| `site/README.md` | 実装とキャンペーンの手順 |
