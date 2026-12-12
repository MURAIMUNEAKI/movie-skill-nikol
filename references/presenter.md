# 案内役キャラクター（右下で動く説明役）と口パク

## 台本での指定
```json
"presenter": {
  "poses":  {"stand": "assets/presenter/pose1.png", "point": "assets/presenter/pose2.png", "file": "assets/presenter/pose3.png", "good": "assets/presenter/pose4.png", "mic": "assets/presenter/pose5.png"},
  "closed": {"stand": "assets/presenter/pose1-closed.png", "point": "...pose2-closed.png", "file": "...pose3-closed.png", "good": "...pose4-closed.png", "mic": "...pose5-closed.png"},
  "credit": "提供：ユーザー"
}
```
- `closed` があると口パクになる。無ければ口は動かない（ほかの動きはそのまま）
- ポーズは type から自動で選ぶ: title→mic／number・points・steps・image・video→point／compare・quote→file／ending→good／ほか stand。カットごとに `"pose": "good"` で上書き
- 動き: 下からせり上がって登場／ポーズが替わると跳ねて0.2秒で切り替え／声の間は小さく弾む／いつもは呼吸と小さなゆれ。白い縁取りと影で背景から浮かせる（`remotion/Presenter.jsx`）

## 配置
| | 案内役 | 本文 | 字幕 |
|---|---|---|---|
| 縦 1080×1920 | 右端 x≈930、頭 y≈1000、足は画面外 | y 210〜970 | 案内役の腰 y 1530〜1650、案内役の手前（ユーザーの希望。ショートの題名欄と少し重なる） |
| 横 1920×1080 | 右端（本文の右を250px空ける） | 左。art のイラストは幅540pxで案内役の左 | 案内役にかからない幅 |
- 縦で `visual.art` があるカットは、イラストを案内役の左下（x30〜500, y1010〜1630）に描く
- 右下は YouTube ショートのいいね等のボタン（x 880〜）と少し重なる。ユーザーの希望で右下にした

## 立ち絵の登録（新しいキャラ）
1. 白背景・横並びの5ポーズのシートを用意（順番: 1 手を組む／2 手で案内／3 資料を抱える／4 グッド／5 マイク）
2. `python -I scripts/cut-poses.py <シート画像> assets/presenters/<名前>` → pose1〜5.png
   - 外側の白と、400px以上の白い島だけ透明にする（ブラウスの光沢まで抜けて穴が開いた失敗から）
3. `python -I scripts/close-mouth.py assets/presenters/<名前>` → pose1〜5-closed.png
4. `assets/presenters/<名前>/_check/*-compare.png`（元・AI・合成）を Read で見て、口が自然に閉じているか確認
- 保存済み: `suit-woman`（紺スーツの女性。**ユーザー提供の画像**。口を閉じた版も保存済み）

## 口パクの仕組み
- render.mjs が各カットの WAV（16bit PCM）を1コマずつ測り、`mouth`（"0101…"）を timeline に入れる。Presenter.jsx は閉じたコマだけ閉じた絵に差し替える
- 判定は「前後3コマの平均より大きいコマ＝音の山」で開く。開きっぱなしは最長4コマ、1コマだけのちらつきは消す。1秒に6〜8回切り替わるのが目安
- 失敗例: 音量だけで判定すると、日本語の音声は途切れが少ないので口が開きっぱなしになった

## close-mouth.py
- 肌色から顔を見つけて切り出し → 1024pxに拡大 → Gemini 3.1 Flash Image（`gemini-3.1-flash-image`・v1beta・camelCase・x-goog-api-key ヘッダー）に「口だけ閉じて」と渡す
- 元とAIの絵で色が大きく違う所（＝口）の重心に楕円をぼかして元の立ち絵へ貼り戻す
- 失敗例: 固定の位置に貼ると、顔の向きが違うポーズで元の開いた口が残った
- `--reuse` 前回のAIの絵を使い回して貼り戻しだけやり直す／`--dry` 顔の切り出し確認だけ
- キーはスキルフォルダの `.env` の `GEMINI_API_KEY`（表示しない）。1ポーズ1回の呼び出し
- 実際に起きたエラー: 403＝キーにIP制限（サーバー用キー）／402＝前払いクレジット切れ（チャージはユーザーが行う）
