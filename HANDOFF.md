# HANDOFF

最終更新: **2027-01-01**（講談社111円セールと Amazonマンガ毎週末セール1月を期間限定枠に追加。同日時点の有効キャンペーンは7件。§2の測定は 2026-09-07 のまま）（このファイルだけ読めば再開できる状態を保つ。**継ぎ足さず書き直す。履歴は git log。**）

---

## 1. いま何をしているのか

Amazon の商品比較サイト「**寸法帳**」の運営。
**カタログに書かれていない寸法**を、メーカー公表値から計算して答える記事を積んでいる。

| | |
|---|---|
| 公開URL | **https://sunpou.nexeed-lab.com/** |
| リポジトリ | `github.com/oshima0627/sunpou`（**`main` が本番**。push すると Cloudflare Workers Builds がデプロイ） |
| ソース | `site/`（Root directory は `/site`） |
| 記事 | **60本**。最新は **記事59 `/camp-chair/table-burner-fit/`（2026-12-31）** |
| 運営者 | 大島 直孝 / info@nexeed-lab.com |
| X | **@sunpou_lab** |

### いまの作業

講談社の新春初売り111円セールと、Amazonマンガ毎週末セール1月を `site/content/campaigns.json` に追加した。2027-01-01 時点の有効枠は7件。トップと記事の PR カードは、件数が増えても連続しないように `site/campaigns.mjs` の分散を広げた。

記事側の最新は記事59。ローテーブル15台の天板の2辺に、ツーバーナー6台の使用時2辺を当てる。90通りのうち載るのは76通り。413Hが載るのは9台。ライダーズテーブルRXはツーバーナー6台がどれも載らない。

出典と未検証は `docs/article-59-camp-table-burner-fit.md`。

### 期間限定キャンペーン

データは `site/content/campaigns.json`。`endAt` を過ぎた枠だけ消える。開始前の枠は HTML に残し、配信 Worker が期間外として削る。

2027-01-01 時点で表示するのは次の7件。

| id | 終了 | リンク |
|---|---|---|
| `music-unlimited-2026` | **2027-01-11T23:59:59+09:00** | `https://www.amazon.co.jp/music/unlimited/?tag=sunpou-22` |
| `shueisha-dashx-12th-2026` | **2027-01-04T23:59:59+09:00** | `https://www.amazon.co.jp/b?node=224657415051&tag=sunpou-22` |
| `kadokawa-newyear-2027-1` | **2027-01-07T23:59:59+09:00** | `https://www.amazon.co.jp/b?node=223981656051&tag=sunpou-22` |
| `audible-standard-2026` | **2027-01-04T23:59:59+09:00** | `https://www.amazon.co.jp/b/ref=adbl_JP_as_0068?ie=UTF8&node=5816607051&tag=sunpou-22` |
| `impress-yearend-sale-3-2026` | **2027-01-03T23:59:59+09:00** | `https://www.amazon.co.jp/b?node=223982039051&tag=sunpou-22` |
| `kodansha-newyear-111-2027` | **2027-01-14T23:59:59+09:00** | `https://www.amazon.co.jp/b?node=223601897051&tag=sunpou-22` |
| `amazon-manga-weekend-2027-01-01` | **2027-01-03T23:59:59+09:00** | `https://www.amazon.co.jp/amz-books/book-deals/?_encoding=UTF8&node=220210079051&navNode=220210079051&tag=sunpou-22` |

終了済み（表示しない）:

| id | 終了 |
|---|---|
| `kindle-bfcm-2026` | **2026-12-07T23:59:59+09:00** |
| `audible-premium-2026` | **2026-12-23T23:59:59+09:00** |
| `impress-yearend-sale-2-2026` | **2026-12-27T23:59:59+09:00** |

確認済み（2027-01-01）:

- 講談社公式 `https://www.amazon.co.jp/b?node=223601897051` … 見出し「講談社 冬のビッグセール 新春初売り」「【冬電書大型割引第2弾】2027年も、いいいちねん（111）に！ 新春初売り111円セール」。期間 2027年01月01日00時00分 ～ 2027年01月14日23時59分（日本時間）。対象は本ページ記載タイトルのみ。割引率は2026年12月18日(金)時点のKindleストア価格が基準
- Amazonマンガ公式 `https://www.amazon.co.jp/amz-books/book-deals/?_encoding=UTF8&node=220210079051&navNode=220210079051` … 名称「Amazonマンガ毎週末セール1月」。注目のセールに「対象の秋田書店作品が50%ポイント還元」。期間 2027年1月1日(金)00時00分 ～ 2027年1月3日(日)23時59分（日本時間）。対象は本ページ記載タイトルのみ。付与ポイントは期間限定ポイント（付与月の翌月末まで有効）

確認済み（2026-12-28）:

- インプレス第3弾公式 `https://www.amazon.co.jp/b?node=223982039051` … タイトル「インプレスグループ年末年始大感謝祭 第3弾」、見出し「199円均一 1/3まで」、期間 2026年12月28日00時00分 ～ 2027年01月03日23時59分（日本時間）。対象は本ページ記載タイトルのみ。割引率は2026年12月14日(月)時点のKindleストア価格が基準

確認済み（2026-12-25）:

- カドカワ祭公式 `https://www.amazon.co.jp/b?node=223981656051` … タイトル「カドカワ祭ニューイヤー2027第1弾」、対象作品10,000点以上、最大80％割引、期間 2026年12月25日00時00分 ～ 2027年01月07日23時59分（日本時間）。対象は本ページ記載タイトルのみ。割引率は2026年12月11日(金)時点のKindleストア価格が基準
- Audible 公式トップ `https://www.audible.co.jp/` … `【1/4まで】毎月1冊のみ聴けるスタンダードプラン4か月月額99円` と `※適用条件あり`

未検証:

- Kindle の開始日、Music Unlimited の年と時刻
- Audible スタンダードの開始日時（公式トップに無し。`startAt` は枠を出すための値）
- Audible スタンダードの終了の年と時刻（公式は「1/4まで」のみ。画面の `until` / `note` には年・時刻を書いていない。自動非表示用 `endAt` は `2027-01-04T23:59:59+09:00`）
- Audible スタンダードの適用条件の詳細（公式は「※適用条件あり」まで。新規限定や自動更新後の金額は書いていない）

## 2. 測定は 2026-09-07 が最新

`docs/measurement-2026-09-07.md`。**次は `/measure`。** アソシエイト審査の期限は **2027-02-21**。

## 3. 次にやること

1. **測定**（`/measure`）
2. 記事59の次候補: テント・寝袋・マットの収納サイズと荷室、プリムス公式が戻ったらツーバーナー3機種の使用時2辺、NX/120の特徴文90cmが仕様の120cmに直るか
3. インプレス第3弾と Amazonマンガ毎週末セール1月は 2027-01-03 23:59 で終わる。終了後の表示落ちを確認する
4. 講談社111円セールは 2027-01-14 23:59 で終わる。終了後の表示落ちを確認する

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
- 公式が「1/4まで」のように年と時刻を出していないときは、画面の `until` / `note` に未確認の年や時刻を書かない
- トップの5件目以降の PR を、閉じた `details.article-more` の中に置かない
- 図版の配列名は記事ごとに分ける。`MAT_BARS` はテント記事が使っている
- パナソニックのドラムは、早見表の洗剤ふた開け時高さより、設置ページの「本体高さ＋上方」のほうが大きい。棚下の主判定は後者
- NX/120 の商品ページ特徴文は天板90×60cm。仕様とニュースリリースは120×60cm。記事59の計算は1200×600mm

```bash
cd site && npm run build && npm test
python3 tools/check-link-position.py
python3 tools/check-article-59.py
```

## 6. 地図

| ファイル | 中身 |
|---|---|
| `site/campaigns.mjs` | PRカードの描画と、トップ・記事への分散差し込み |
| `site/content/campaigns.json` | 期間限定キャンペーン。`highlight` / `ctaLabel` は任意 |
| `site/ui-plan-a.mjs` | 案Aのトップ・結論カード・製品カード・検索索引 |
| `site/public/plan-a.css` | 案Aの見た目 |
| `site/public/search.js` | サイト内検索 |
| `docs/article-59-camp-table-burner-fit.md` | 最新記事の出典・検算・未検証 |
| `specs/article-contract.md` | 公開の二値基準 |
| `site/README.md` | 実装とキャンペーンの手順 |
