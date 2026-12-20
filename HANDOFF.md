# HANDOFF

最終更新: **2026-12-20**（記事56本。最新は記事55 `/single-burner/gotoku-pot-fit/`。期間限定枠にインプレスグループ年末年始大感謝祭 第2弾を追加。Amazon直リンクの追加は [#77](https://github.com/oshima0627/sunpou/pull/77)。§2の測定は 2026-09-07 のまま。成長台帳のベースラインは 2026-10-28。⚠️ **測定そのものは古い**）（このファイルだけ読めば再開できる状態を保つ。**継ぎ足さず書き直す。履歴は git log。**）

---

## 1. いま何をしているのか

Amazon の商品比較サイト「**寸法帳**」（旧称「寸法で選ぶ」）の運営。
**カタログに書かれていない寸法**を、メーカー公表値から計算して答える記事を積んでいる。

| | |
|---|---|
| 公開URL | **https://sunpou.nexeed-lab.com/** |
| リポジトリ | `github.com/oshima0627/sunpou`（**`main` が本番**。push すると Cloudflare Workers Builds がデプロイ） |
| ソース | `site/`（Root directory は `/site`） |
| 記事 | **56本**。最新は **記事55 `/single-burner/gotoku-pot-fit/`（2026-12-17）** → `docs/article-55-single-burner-gotoku-pot-fit.md`。五徳の外径と内径がある3機種に、ポットの公表直径6つを当てた。18組のうち載るのは5組。120mmが載るのは ST-310 だけ（余り10mm）。SOD-300S は8mm、SOD-320 は14mmはみ出す。128mmの余りは2mm。101mmは3機種とも載る。小さすぎは0組（内径まで最短41mm）。底径の語は未掲載。ST-340 の推奨上限190mmはゴトク130mmより60mm大きい。収納サイズの荷室と、ローテーブル×ツーバーナーは見送り。検索ボリュームは未取得（仮説）。Amazon直リンクは載せていない。`afbody: none`。`bounty: outdoor`。検算は `tools/check-article-55.py`。PR は [#76](https://github.com/oshima0627/sunpou/pull/76)。直前は記事54 `/washer/vertical-door-width-fit/` |
| 運営者 | 大島 直孝 / info@nexeed-lab.com |
| X | **@sunpou_lab**（予約は 2026-09-18 まで。当時フォロワー0） |

### 期間限定キャンペーン

データは `site/content/campaigns.json`。`endAt` を過ぎた枠だけ消える。

| id | 終了 | リンク |
|---|---|---|
| `kindle-bfcm-2026` | **2026-12-07T23:59:59+09:00** | 終了済み。表示はサイト側が落とす |
| `audible-premium-2026` | **2026-12-23T23:59:59+09:00** | Audible の Amazon URL |
| `music-unlimited-2026` | **2027-01-11T23:59:59+09:00** | `https://www.amazon.co.jp/music/unlimited/?tag=sunpou-22` |
| `impress-yearend-sale-2-2026` | **2026-12-27T23:59:59+09:00** | `https://www.amazon.co.jp/b?node=223982038051&tag=sunpou-22`。開始は **2026-12-21T00:00:00+09:00**。公式ページ（2026-12-20取得）で名称・期間・「本ページに記載のタイトルのみ」を確認済み |

Kindle の開始日、Music Unlimited の年と時刻は **未検証**（HANDOFF 2026-12-03 の注記のまま）。

## 2. 測定は 2026-09-07 が最新

`docs/measurement-2026-09-07.md`。表示は6日で17倍（80.6/日）、クリック6、CTR 1.2%、注文0。**次は `/measure`。** 2026-10-28 の成長台帳ベースライン（過去3か月: クリック62、表示4,700、CTR 1.3%）は `docs/growth-ledger.md` §2。変更後の数字は未記入。

アソシエイト審査の期限は **2027-02-21**（申請2026-08-25 + 180日）。未達なのは適格販売3件。却下後の再審査は無い。自己購入はカウント外。価格・在庫・商品画像は使えない。

## 3. 次にやること

1. **測定**（`/measure`）。2026-09-07 から空いている
2. Amazon直リンク（2026-12-18、[#77](https://github.com/oshima0627/sunpou/pull/77)）。洗濯機・冷蔵庫で、商品ページの型番と外形が一致した15キーを `site/content/amazon-products.json` に足した。検索のまま残した型番と、`B0FN3QH4NX`（CB-SL-1。商品名「-」は title のブランド欄が空なだけで、ページの型番と 328×275×84mm は一致。差し替えなし）の理由は、そのPR本文。キャンペーン枠は 2026-12-20 にインプレス第2弾を追加済み
3. 記事55の次候補（`docs/article-55-…` §6）: 収納サイズの合計と荷室／ローテーブルとツーバーナー外形／内径が文章に無いバーナー
4. 記事54の次候補: 手掛けの出幅が本文で揃った型番／水栓の高さ／ES-GE5K の設置幅640mmの条件
5. タイトル短縮は上位3ページだけ（`cassette-konro/erabikata`、`kyatatsu/tenban-takasa`、`cassette-konro/bombe-honsuu`）。一斉には変えない
6. クーラーボックスの本数記事は増やさない

## 4. 記事55で残した未検証

- クッカー6つの底径。底が公表直径より小さいか
- 爪の厚み、風、実際に置いた傾き
- 水や食材を入れた合計が耐荷重5kgを超えるか
- GS-100R2 の φ106mm を五徳外径と読むこと（ページはゴトク径と書いていない）
- MG-142 は φ76.2 だが直火禁止。判定に入れていない
- E-104 の φ120 が取手を含むか。SOD-460 の 144×144mm を直径と読むこと
- カタログのチタンポット1100は158mm。現行ページの156mmを採用し、158mmは使っていない
- ST-340・P-153・SOD-311・CB-JCB・ST-350・GS-1000 の五徳内径
- 検索ボリューム
- Amazon直リンク。ST-310 と SCS-008T は型番は見えたが、記事の五徳内外径と φ120 は商品ページに無かった

## 5. 判断待ち

| # | 内容 |
|---|---|
| 1 | Amazonbot を許可のまま維持するか |
| 2 | 保冷力だけの記事を作るか（サイトの射程外） |
| 3 | `/coolerbox/daiwa-shimano/` の「どちらが上とは書かない」と製品カード |
| 4 | 審査期限（2027-02-21）に販売3件が届かないときの扱い。広告購入は規約で使えない |
| 5 | クールラインの公式表記は α III、サイトは α3。直すなら一斉 |

## 6. 踏みやすい罠

- 数値と引用は curl かブラウザで取り、検索要約を信じない。403 でも実ブラウザで取れるサイトがある
- 日本語の太字は、閉じの `**` を約物の直後に置いて後ろに文字を続けない
- 図版の正は `tools/figures/figures.py`。PNG を直接いじらない。`python tools/figures/build.py <名前>`
- `eyecatch` と同じ画像を本文に書くと2回出る
- 価格・在庫は書かない。カードの数字はその商品の表の行に出す
- 計算値を「実測」と書かない。未確認は `未検証`
- 原稿の正は `site/content/articles/`。長い日本語は Write で書く
- `site/public/` を直しても、配信は `node site/build.mjs` の `dist/`
- ワークツリーを始めたら `cd site && npm install`
- ASIN は商品ページを開いて型番と寸法が一致したものだけ `site/content/amazon-products.json` に載せる。トラッキングIDは `sunpou-22`
- 2026-09-16 以降、Cloudflare のチェックが緑なら main へ squash マージしてよい（本人のみのリポジトリ）

```bash
cd site && npm run build
python3 tools/check-article-55.py
python3 tools/figures/build.py single-burner-gotoku-pot-fit-eyecatch
python3 tools/figures/photo_eyecatch.py single-burner-gotoku-pot-fit
python3 tools/make-card-thumbs.py
```

## 7. 地図

| ファイル | 中身 |
|---|---|
| `docs/article-55-single-burner-gotoku-pot-fit.md` | 最新記事の出典・検算・未検証 |
| `docs/growth-ledger.md` | 変更履歴。ベースラインは 2026-10-28 |
| `docs/measurement-2026-09-07.md` | 測定の最新 |
| `specs/article-contract.md` | 公開の二値基準 |
| `site/README.md` | 実装とキャンペーンの手順 |
