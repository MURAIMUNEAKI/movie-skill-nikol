# サムネイル・表紙

| 作るもの | サイズ | 作り方 | 出力 |
|---|---|---|---|
| 横長動画のサムネ | 1280×720 | 横案件の台本に `thumbnail`（複数案は `thumbnails`）→ `thumb.mjs` | out/thumbnail.png（案は -a, -b…） |
| ショートの表紙 | 1080×1920 | 本編の `"cover": true` のカット（無ければ1カット目）を字幕なしで自動書き出し | out/cover.png |
| ショートの縦サムネ（専用デザイン） | 1080×1920 | 縦案件の台本に `shortsThumbnail` → `thumb.mjs` | out/thumbnail-shorts.png |
| ショートの縦サムネ（本編の1カット） | 1080×1920 | `still-shot.mjs`（下記） | 指定した名前 |

- 必ず Read で原寸と `review/thumb-small*.png`（スマホ一覧の大きさ）を見て、見出しと赤帯が読めること
- YouTube Studio のショートの詳細画面にもサムネのアップロード欄がある（**2MB 以下**）。PNG が大きいときは JPG も渡す

## 標準のサムネ：hype 型（ユーザー指定がなければこれで作る）
![hype 型の例](thumb-hype-example.jpg)

```json
"thumbnail": {"layout": "hype", "tag": "公共ベンダー向け", "heading": "デジタル庁基準の\nAI駆動開発\n指示は[1行!?]", "presenter": "assets/presenter/pose2.png"}
```
- `tag`（左上の黄色タグ）: だれ向けか・何が得かを10字前後で（例: 「公共ベンダー向け」「自治体・個人は年会費無料」）
- `heading`: `\n` で3行まで。1行目＝話題、2行目＝いちばん大きく見せたい言葉、3行目＝驚き・疑問で終わるつかみ。**つかみの核心だけ `[ ]` で囲む**（黄色・1.4倍・少し傾く）。3行目の下に赤い筆の線が自動で入る
- `presenter`: 案内役の手が見出しを指す絵（`pose2`＝手で案内 が合う。`pose4`＝グッド も可）。顔が切れる・小さいときは `presenterHeight`（既定1500）・`presenterRight`（既定-150）・`presenterTop`（既定20）で調整
- 必ず原寸と `review/thumb-small*.png` を Read し、見出しが人物の手や顔に重なっていないか、黄色の語が読めるかを見る

## 横長サムネの型（`thumbnail.layout`）
| layout | 見た目 | 主な項目 |
|---|---|---|
| 既定 | 左に見出し、右に回転リング＋章番号 | `badge`, `heading`, `hook`(赤帯), `points`, `mark` |
| `bold` | 特大2行コピー＋書類と赤スタンプ | `heading`, `hook`, `stamp`, `doc` |
| `series` | 上にシリーズ帯、左に章バッジ＋見出し＋赤帯＋チップ、右に人物写真 | `band`, `badge`, `heading`, `hook`, `chips`, `photo`(`photoHeight/Right/Top`) か `"art": "spec"` |
| `illust` | 左に特大2行見出し＋赤帯＋チップ、右に art イラストの完成コマ | `art`, `artFrame`(既定90), `presenter`, `colorful` |
| **`hype`（標準・おすすめ）** | YouTuber風の煽り型。濃い青→紫→マゼンタに集中線と回路線、左上に黄色タグ、白い極太見出し（`[ ]` の語だけ黄色で特大）、最後の行の下に赤い筆の線、右に案内役のバストアップ | `tag`, `heading`, `presenter`(`presenterHeight/Right/Top`) |
- illust 型に `"presenter": "assets/presenter/pose4.png"` で右端に案内役を大きく立たせる（イラストは400pxで左奥）
- illust 型に `"colorful": true` で紫→ピンクのグラデーション＋白／黄の見出し（`"style": "dopa"` の動画にそろえる）
- series 型の `"art": "spec"` は市役所＋仕様書チェックリスト＋鉛筆のSVG（自治体仕様書シリーズ第1章で採用）
- 人物写真（著者の顔写真など）は `public/assets/` にコピーして `photo` に指定

## 本編の1カットを縦サムネにする（still-shot.mjs）
```powershell
node $S\scripts\still-shot.mjs <縦案件> --shot h5 --visual-from ../横案件/shot-script.json:s9 --same-color --out out/thumbnail-vertical.png
```
- 字幕と進行バーを消して、カットの終わり近く（`--at 0.9`）を1枚書き出す
- `--visual-from` 別案件（横長など）のカットの文言・イラストを借りる／`--same-color` その案件と同じ dopa 背景色にする
- 縦で案内役がいると、art のイラストは案内役の左下に入る

## 失敗例
- 見出しを自動で折り返すと「自治体仕様／書」のように折れて赤帯に隠れた → `\n` の位置でだけ改行（`whiteSpace: 'pre'`）
- `WebkitTextStroke` で縁取りすると字形の重なりが線で浮き出た → 縁取りは textShadow
- 静止画では `<Freeze>` が効かず、イラストが出現前（0コマ目）で描かれた → `<Art frame={90}>` でコマを直接渡す
- 赤帯がイラストのラベルに重なった → イラストの位置を上げた。毎回目で確認する
- 下1/4（縦）はショート一覧で題名が重なる → 大事な文字は上半分に置く
