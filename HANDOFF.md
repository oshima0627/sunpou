# HANDOFF

最終更新: **2026-12-14**（記事55。最新は記事54 `/washer/vertical-door-width-fit/`。§2の測定は 2026-09-07 のまま。成長台帳のベースラインは 2026-10-28。⚠️ **測定そのものは古い**）（このファイルだけ読めば再開できる状態を保つ。**継ぎ足さず書き直す。履歴は git log。**）

---

## 1. いま何をしているのか

Amazon の商品比較サイト「**寸法帳**」（旧称「寸法で選ぶ」）の運営。
**カタログに書かれていない寸法**を、メーカー公表値から計算して答える記事を積んでいる。

| | |
|---|---|
| 公開URL | **https://sunpou.nexeed-lab.com/** |
| リポジトリ | `github.com/oshima0627/sunpou`（**`main` が本番**。push すると Cloudflare Workers Builds がデプロイ） |
| ソース | `site/`（Root directory は `/site`） |
| 記事 | **55本**。最新は **記事54 `/washer/vertical-door-width-fit/`（2026-12-14）** → `docs/article-54-washer-vertical-door-width-fit.md`。縦型11機種のホースを含む外形幅を開口600／650／700mmで判定。600mmは8機種（余り0mmは ES-GV10L と AW-9DPB6。最小の入りは NA-FA10K6 の8mm）。出るのは3機種（不足37mmが2、40mmは BW-X120P）。650mmは11機種、余り10mmがいちばん小さい。依頼の第1〜第3候補（買い替え外形差・ふた全開・奥行とかさ上げ）は既存と重なるので不採用。検索ボリュームは未取得（仮説）。Amazon直リンクは NA-FA10K6-W（B0GWCXR3HR）と NA-FA12V6-W（B0GWCJYB7F）。`afbody: none`。検算は `tools/check-article-54.py`。PR は [#75](https://github.com/oshima0627/sunpou/pull/75)。直前は記事53 `/sleeping-bag/height-limit-fit/` |
| 運営者 | 大島 直孝 / info@nexeed-lab.com |
| X | **@sunpou_lab**（予約は 2026-09-18 まで。当時フォロワー0） |

### 期間限定キャンペーン

データは `site/content/campaigns.json`。`endAt` を過ぎた枠だけ消える。

| id | 終了 | リンク |
|---|---|---|
| `kindle-bfcm-2026` | **2026-12-07T23:59:59+09:00** | 2026-12-14時点では終了時刻を過ぎている。表示はサイト側が落とす |
| `audible-premium-2026` | **2026-12-23T23:59:59+09:00** | Audible の Amazon URL |
| `music-unlimited-2026` | **2027-01-11T23:59:59+09:00** | `https://www.amazon.co.jp/music/unlimited/?tag=sunpou-22` |

Kindle の開始日、Music Unlimited の年と時刻は **未検証**（HANDOFF 2026-12-03 の注記のまま）。

## 2. 測定は 2026-09-07 が最新

`docs/measurement-2026-09-07.md`。表示は6日で17倍（80.6/日）、クリック6、CTR 1.2%、注文0。**次は `/measure`。** 2026-10-28 の成長台帳ベースライン（過去3か月: クリック62、表示4,700、CTR 1.3%）は `docs/growth-ledger.md` §2。変更後の数字は未記入。

アソシエイト審査の期限は **2027-02-21**（申請2026-08-25 + 180日）。未達なのは適格販売3件。却下後の再審査は無い。自己購入はカウント外。価格・在庫・商品画像は使えない。

## 3. 次にやること

1. **測定**（`/measure`）。2026-09-07 から空いている
2. 記事54の次候補（`docs/article-54-…` §6）: 手掛けの出幅が本文で揃った型番／水栓の高さ／ES-GE5K の設置幅640mmの条件
3. 記事53の次候補: 収納サイズを荷室の高さに足す／モンベルの適応身長／イスカ全長208cmの他型番
4. タイトル短縮は上位3ページだけ（`cassette-konro/erabikata`、`kyatatsu/tenban-takasa`、`cassette-konro/bombe-honsuu`）。一斉には変えない
5. クーラーボックスの本数記事は増やさない

## 4. 記事54で残した未検証

- 実住宅のドア内のり。戸当たり、ノブ、敷居、梱包、台車を含む実搬入
- ホースを外して通るか。廊下で奥行を開口に向けられるか
- 日立・東芝の手掛けの出幅（「含まない」と書くだけで mm は無い）
- NA-FA8H6 と NA-FA10K6 の、手掛けを除いた本体幅
- NA-FA9K6 の手掛け幅（総外形592×635×1071mmだけ確認）
- NA-FA12V6 製品ページの「高さ1.086 mm」（採用していない。仕様表の1086mm）
- ES-GE5K の設置幅640mmをドアの通過に使うか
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
python3 tools/check-article-54.py
python3 tools/figures/build.py washer-vertical-door-width-fit-eyecatch
python3 tools/figures/photo_eyecatch.py washer-vertical-door-width-fit
```

## 7. 地図

| ファイル | 中身 |
|---|---|
| `docs/article-54-washer-vertical-door-width-fit.md` | 最新記事の出典・検算・未検証 |
| `docs/growth-ledger.md` | 変更履歴。ベースラインは 2026-10-28 |
| `docs/measurement-2026-09-07.md` | 測定の最新 |
| `specs/article-contract.md` | 公開の二値基準 |
| `site/README.md` | 実装とキャンペーンの手順 |
