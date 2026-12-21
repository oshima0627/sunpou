# HANDOFF

最終更新: **2026-12-22**（記事57本。最新は記事56 `/washer/faucet-height-fit/`。期間限定枠に集英社ダッシュエックス文庫創刊12周年を追加。Amazon直リンクの追加は [#77](https://github.com/oshima0627/sunpou/pull/77)。§2の測定は 2026-09-07 のまま。成長台帳のベースラインは 2026-10-28。⚠️ **測定そのものは古い**）（このファイルだけ読めば再開できる状態を保つ。**継ぎ足さず書き直す。履歴は git log。**）

---

## 1. いま何をしているのか

Amazon の商品比較サイト「**寸法帳**」（旧称「寸法で選ぶ」）の運営。
**カタログに書かれていない寸法**を、メーカー公表値から計算して答える記事を積んでいる。

| | |
|---|---|
| 公開URL | **https://sunpou.nexeed-lab.com/** |
| リポジトリ | `github.com/oshima0627/sunpou`（**`main` が本番**。push すると Cloudflare Workers Builds がデプロイ） |
| ソース | `site/`（Root directory は `/site`） |
| 記事 | **57本**。最新は **記事56 `/washer/faucet-height-fit/`（2026-12-21）** → `docs/article-56-washer-faucet-height-fit.md`。公式の蛇口高さを、想定の水栓1050／1100／1150／1200mmと比べた。ドラム9機種。1200mmで壁ピタ不要は5機種。1150mmは2機種。1100mmと1050mmは0機種。NA-LX129FLは1390mmで、1200mmに190mm足りない。不要高さとホース含む高さの差は85〜330mm。冷蔵庫のカウンターはみ出しとドア前方の通路は不採用。検索ボリュームは未取得（仮説）。Amazon直リンクは NA-LX129FL-W、NA-SD10UBL-W、ES-X12C。`afbody: none`。検算は `tools/check-article-56.py`。PR は [#79](https://github.com/oshima0627/sunpou/pull/79)。直前は記事55 `/single-burner/gotoku-pot-fit/` |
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
| `shueisha-dashx-12th-2026` | **2027-01-04T23:59:59+09:00** | `https://www.amazon.co.jp/b?node=224657415051&tag=sunpou-22`。開始は **2026-12-22T00:00:00+09:00**。公式ページ（2026-12-22取得）で名称・期間・「本ページに記載のタイトルのみ」・割引率の基準日（2026年12月8日時点のKindleストア価格）を確認済み |

Kindle の開始日、Music Unlimited の年と時刻は **未検証**（HANDOFF 2026-12-03 の注記のまま）。

## 2. 測定は 2026-09-07 が最新

`docs/measurement-2026-09-07.md`。表示は6日で17倍（80.6/日）、クリック6、CTR 1.2%、注文0。**次は `/measure`。** 2026-10-28 の成長台帳ベースライン（過去3か月: クリック62、表示4,700、CTR 1.3%）は `docs/growth-ledger.md` §2。変更後の数字は未記入。

アソシエイト審査の期限は **2027-02-21**（申請2026-08-25 + 180日）。未達なのは適格販売3件。却下後の再審査は無い。自己購入はカウント外。価格・在庫・商品画像は使えない。

## 3. 次にやること

1. **測定**（`/measure`）。2026-09-07 から空いている
2. Amazon直リンク（2026-12-18、[#77](https://github.com/oshima0627/sunpou/pull/77)）。洗濯機・冷蔵庫で、商品ページの型番と外形が一致した15キーを台帳に足した。記事56で使った3キーは 2026-12-21 に再確認済み。キャンペーン枠は 2026-12-22 にダッシュエックス文庫12周年を追加
3. 記事56の次候補（`docs/article-56-…` §6）: 手掛けの出幅／ES-GE5K の設置幅640mm／縦型の壁ピタmm／冷蔵庫ドア前方の別定義
4. 記事55の次候補: 収納サイズの合計と荷室／ローテーブルとツーバーナー外形／内径が文章に無いバーナー
5. タイトル短縮は上位3ページだけ（`cassette-konro/erabikata`、`kyatatsu/tenban-takasa`、`cassette-konro/bombe-honsuu`）。一斉には変えない
6. クーラーボックスの本数記事は増やさない

## 4. 記事56で残した未検証

- 実住宅の設置面から蛇口まで。防水パンの底、かさ上げ
- 蛇口の形と壁からの出幅
- 東芝カタログ2026-04の108cm／120cmと、設置ページの1000／1120の差。主判定は設置ページ
- TW-137XP6 の型番専用の据付説明書。設置チェックの122cmは表の見出しに型番が無い
- 縦型の壁ピタmm（パナソニック FA、シャープ縦型、日立縦型）
- 東芝カタログの1220mmを AW-12DPB6 に使うか
- 1050／1100／1150／1200を住宅の標準と見なすこと
- 検索ボリューム
- Amazon直リンク以外の型番。蛇口の条件は商品ページに無かった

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
python3 tools/check-article-56.py
python3 tools/figures/build.py washer-faucet-height-fit-eyecatch
python3 tools/figures/photo_eyecatch.py washer-faucet-height-fit
python3 tools/make-card-thumbs.py
```

## 7. 地図

| ファイル | 中身 |
|---|---|
| `docs/article-56-washer-faucet-height-fit.md` | 最新記事の出典・検算・未検証 |
| `docs/growth-ledger.md` | 変更履歴。ベースラインは 2026-10-28 |
| `docs/measurement-2026-09-07.md` | 測定の最新 |
| `specs/article-contract.md` | 公開の二値基準 |
| `site/README.md` | 実装とキャンペーンの手順 |
