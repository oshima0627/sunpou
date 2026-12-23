# HANDOFF

最終更新: **2026-12-23**（Audible カードのハイライトを「3か月 月額99円（500円分ギフト付き）」に直した。ブランチ `cursor/audible-highlight-clarity-1fbe`。**main へは未マージ。** 記事57本。最新は記事56 `/washer/faucet-height-fit/`。§2の測定は 2026-09-07 のまま）（このファイルだけ読めば再開できる状態を保つ。**継ぎ足さず書き直す。履歴は git log。**）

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

Audible キャンペーンPRカードのハイライト表記を直している。ブランチは `cursor/audible-highlight-clarity-1fbe`。**main へのマージはしていない。**

- 旧: `3か月 月額99円＋500円分`（支払うのか受け取るのか分かりにくい）
- 新: `3か月 月額99円（500円分ギフト付き）`
- `highlight` 未設定時のフォールバックは `item.label`、それも無ければ `title`。`＋` で支払い額と特典額を合算する自動抽出は無い
- Audible の `label` はもともと `（500円分のギフトカード付き）`
- カードは `highlight` の大きな要点、`PR` / `期間限定` / 短い終了日、オレンジの CTA、公式条件の注記
- `highlight` と `ctaLabel` は任意。無いときは `label` / `title` と「キャンペーンを見る →」
- トップは用途チップ直下、新着3件目の後、6件目の後、新着一覧の下に1件ずつ
- 記事は最初の買いリンクより後の h2 のあいだと記事末尾。1件だけのときは関連記事の下
- 各カードは独立した `<!--campaign-->` 枠。Worker が期限切れを削ると枠ごと消える
- 案Aの見た目は `site/ui-plan-a.mjs` がビルド後に載せる。記事本文は書き換えない
- もしもは media 689246 のまま。687816 は使っていない

### 期間限定キャンペーン

データは `site/content/campaigns.json`。`endAt` を過ぎた枠だけ消える。

| id | 終了 | リンク |
|---|---|---|
| `kindle-bfcm-2026` | **2026-12-07T23:59:59+09:00** | 終了済み。表示はサイト側が落とす |
| `audible-premium-2026` | **2026-12-23T23:59:59+09:00** | Audible の Amazon URL |
| `music-unlimited-2026` | **2027-01-11T23:59:59+09:00** | `https://www.amazon.co.jp/music/unlimited/?tag=sunpou-22` |
| `impress-yearend-sale-2-2026` | **2026-12-27T23:59:59+09:00** | `https://www.amazon.co.jp/b?node=223982038051&tag=sunpou-22` |
| `shueisha-dashx-12th-2026` | **2027-01-04T23:59:59+09:00** | `https://www.amazon.co.jp/b?node=224657415051&tag=sunpou-22` |

Kindle の開始日、Music Unlimited の年と時刻は **未検証**。

Audible の条件（最初の3か月月額99円、500円分のギフトカード付き）は 2026-12-22 に公式細則で確認。ハイライトの言い回しは 2026-12-23 に「（500円分ギフト付き）」へ変更。Music の「最初の3か月 0円」、インプレスの「対象 499円均一」、ダッシュエックスの「最大70%OFF」は 2026-12-22 に公式ページで確認。

## 2. 測定は 2026-09-07 が最新

`docs/measurement-2026-09-07.md`。**次は `/measure`。** アソシエイト審査の期限は **2027-02-21**。

## 3. 次にやること

1. Audible ハイライト修正のPRを確認する。問題なければ本人が main へ入れる
2. **測定**（`/measure`）
3. 記事56の次候補は従来どおり（手掛けの出幅／ES-GE5K の設置幅640mm など）

## 4. 判断待ち

| # | 内容 |
|---|---|
| 1 | Amazonbot を許可のまま維持するか |
| 2 | Audible ハイライト修正のPRを main に入れるか |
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
- 記事の PR カードは最初の `class="buy"` より前に置かない。置くと `check-link-position.py` の 20% を超える記事が出る
- キャンペーンの highlight で支払い額と特典額を `＋` で並べない。特典は `（〜付き）` と書く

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
| `docs/article-56-washer-faucet-height-fit.md` | 最新記事の出典・検算・未検証 |
| `specs/article-contract.md` | 公開の二値基準 |
| `site/README.md` | 実装とキャンペーンの手順 |
