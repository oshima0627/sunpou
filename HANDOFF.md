# HANDOFF

最終更新: **2026-12-10**（記事54。最新は記事53 `/sleeping-bag/height-limit-fit/`。§2の測定は 2026-09-07 のまま。成長台帳のベースラインは 2026-10-28。⚠️ **測定そのものは古い**）（このファイルだけ読めば再開できる状態を保つ。**継ぎ足さず書き直す。履歴は git log。**）

---

## 1. いま何をしているのか

Amazon の商品比較サイト「**寸法帳**」（旧称「寸法で選ぶ」）の運営。
**カタログに書かれていない寸法**を、メーカー公表値から計算して答える記事を積んでいる。

| | |
|---|---|
| 公開URL | **https://sunpou.nexeed-lab.com/** |
| リポジトリ | `github.com/oshima0627/sunpou`（**`main` が本番**。push すると Cloudflare Workers Builds がデプロイ） |
| ソース | `site/`（Root directory は `/site`） |
| 記事 | **54本**。最新は **記事53 `/sleeping-bag/height-limit-fit/`（2026-12-10）** → `docs/article-53-sleeping-bag-height-limit-fit.md`。寝袋13行の全長と対応上限。身長180cmで出るのは5行（不足2cmは全長210cm・上限178cm）。170cmで出るのは3行。160cmが範囲外なのは1468の1行。余りは23〜44cm。テントの床とマット、チェアとテーブル、クーラーの本数は既存と重なるので不採用。検索ボリュームは未取得（仮説）。Amazon直リンクは未掲載。`afbody: none`。`bounty: outdoor`。検算は `tools/check-article-53.py`。直前は記事52 `/washer/door-opening-width-fit/` |
| 運営者 | 大島 直孝 / info@nexeed-lab.com |
| X | **@sunpou_lab**（予約は 2026-09-18 まで。当時フォロワー0） |

### 期間限定キャンペーン

データは `site/content/campaigns.json`。`endAt` を過ぎた枠だけ消える。

| id | 終了 | リンク |
|---|---|---|
| `kindle-bfcm-2026` | **2026-12-07T23:59:59+09:00** | 2026-12-10時点では終了時刻を過ぎている。表示はサイト側が落とす |
| `audible-premium-2026` | **2026-12-23T23:59:59+09:00** | Audible の Amazon URL |
| `music-unlimited-2026` | **2027-01-11T23:59:59+09:00** | `https://www.amazon.co.jp/music/unlimited/?tag=sunpou-22` |

Kindle の開始日、Music Unlimited の年と時刻は **未検証**（HANDOFF 2026-12-03 の注記のまま）。

## 2. 測定は 2026-09-07 が最新

`docs/measurement-2026-09-07.md`。表示は6日で17倍（80.6/日）、クリック6、CTR 1.2%、注文0。**次は `/measure`。** 2026-10-28 の成長台帳ベースライン（過去3か月: クリック62、表示4,700、CTR 1.3%）は `docs/growth-ledger.md` §2。変更後の数字は未記入。

アソシエイト審査の期限は **2027-02-21**（申請2026-08-25 + 180日）。未達なのは適格販売3件。却下後の再審査は無い。自己購入はカウント外。価格・在庫・商品画像は使えない。

## 3. 次にやること

1. **測定**（`/measure`）。2026-09-07 から空いている
2. 記事53の次候補（`docs/article-53-…` §6）: 収納サイズを荷室の高さに足す／モンベルの適応身長（2026-12-10は商品ページが取れず）／イスカ全長208cmの他型番
3. 記事52の次候補は月曜分のまま: 縦型を同じ開口に当てる／手掛けを含む幅が本文で揃った型番／水栓の高さ
4. タイトル短縮は上位3ページだけ（`cassette-konro/erabikata`、`kyatatsu/tenban-takasa`、`cassette-konro/bombe-honsuu`）。一斉には変えない
5. クーラーボックスの本数記事は増やさない

## 4. 記事53で残した未検証

- 地面に寝たときの頭や足の出方
- 各社の「まで」の測り方が同じか
- 1468以外の全長208cmに、FAQの170〜185cmが当てはまるか
- 1517の推奨文を上限として読むこと（読んでいない。195cmに170cmが収まるかは未掲載）
- MOUNTAIN PEAK 700の「身長180cm」に「まで」が無い
- 全長だけの型番（コールマン約190cm、スノーピーク196cm、RABAIMA 233×140cm、MINIMARHYTHM、キッズ181.5cm）の対応上限
- モンベルの適応身長（2026-12-10に公式ショップが商品仕様を返さなかった）
- 収納サイズと荷室
- 検索ボリューム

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
python3 tools/check-article-53.py
python3 tools/figures/build.py sleeping-bag-height-limit-fit-eyecatch
python3 tools/figures/photo_eyecatch.py sleeping-bag-height-limit-fit
```

## 7. 地図

| ファイル | 中身 |
|---|---|
| `docs/article-53-sleeping-bag-height-limit-fit.md` | 最新記事の出典・検算・未検証 |
| `docs/growth-ledger.md` | 変更履歴。ベースラインは 2026-10-28 |
| `docs/measurement-2026-09-07.md` | 測定の最新 |
| `specs/article-contract.md` | 公開の二値基準 |
| `site/README.md` | 実装とキャンペーンの手順 |
