---
name: kaisetsu-douga-maker
description: 解説動画メーカー（kaisetsu-douga-maker）。日本語の解説・案内動画を Remotion で作るスキル。縦ショート（1080×1920・TikTok/リール/YouTubeショート）と横長（1920×1080・YouTube通常動画）の両方に対応し、「調査→台本(shot-script.json)→台本チェック→ナレーション音声(Edge TTS/Windows音声)→書き出し→一覧画像で目視→納品(動画・表紙・サムネ・字幕SRT・投稿文・出典)」を段階ゲートで進める。9種のカット・6配色・派手モード(dopa)・動くSVGイラスト・右下で動く案内役キャラ（口パク）・効果音とBGMの合成・横/縦サムネイル。さらに「○○版応援団動画」のようにレシピ名で頼まれたら、ひな形（templates/recipes/）から横長＋ショート＋サムネ3種＋投稿文の一式を1コマンド（package.mjs）で作り直せる。「ショート動画を作って」「この記事/サイトを動画に」「YouTube用に動画化」「○○版応援団動画を作って」と頼まれたときに使う。
---

# 解説動画メーカー（kaisetsu-douga-maker）

テーマ・記事・URL から、**根拠のある解説動画**を作る。調べる・書く・目で確かめるのは Claude、数値計算・音声・書き出しはスクリプト。

- スキルの場所: Claude Code は `~/.claude/skills/kaisetsu-douga-maker`、Codex は `~/.agents/skills/kaisetsu-douga-maker`、clone したフォルダを直接使うときはそのフォルダ（以下 `$S`）。GitHub から入れる手順は README.md
- 動作確認済み: Windows 11 / Node 22 / Remotion 4.0.549 / Edge TTS（ja-JP-NanamiNeural）
- Remotion 公式のエージェント用スキル（任意）: 新しいカット・アニメーション・Remotion の API で迷ったら [remotion-dev/skills](https://github.com/remotion-dev/skills) の `remotion-best-practices` / `remotion-markup`（説明: https://www.remotion.dev/docs/agents/skills ）を参照する。入っていなければ、ユーザーの了承を得てから `npx skills add remotion-dev/skills`。このスキルの台本・スクリプトで作る範囲では不要
- 詳しい資料: [台本の書き方](references/storyboard-guide.md)／[案内役キャラと口パク](references/presenter.md)／[サムネイル](references/thumbnails.md)／[考え方の出どころ](references/inspirations.md)

## 絶対ルール
1. **出典のない数字・引用は使わない。** number / quote カットには `sourceIds` 必須（台本チェックがエラーにする）
2. **一覧画像（review/contact.png）・表紙・サムネを Read で目視してから納品する。** 数値チェックOKだけで「完成」と言わない
3. **素材の権利を確かめる。** ユーザー提供・自作・スクショ（引用の範囲）・AI生成（`"ai": true` で画面に表示）のどれかを `credit` に書く。ダウンロードは1件ずつユーザーに確認
4. **声は Edge TTS の ja-JP-NanamiNeural に統一する（だれが作っても同じ声）。** Edge TTS はナレーション文を Microsoft に送るので、社外秘・個人情報を含む台本は `--provider sapi`（オフライン・別の声）
5. **投稿はしない。** アップロードはユーザー。Claude は投稿文まで
6. 台本チェックのエラーが0になるまで音声・書き出しに進まない
7. APIキー（`.env`）は表示しない。他のプロジェクトの `.env` を探しに行かない

## どの進め方にするか
| 頼まれ方 | 進め方 |
|---|---|
| 「○○版応援団動画を作って」などレシピ名つき | **A. レシピで一式を作る**（下記） |
| 新しいテーマ・記事・サイトを動画に | **B. 1から作る**（作業の流れ 1〜7） |
| 作った動画の直し（色・位置・サムネ） | 案件フォルダの台本を直して `make.mjs` / `thumb.mjs` を再実行 |

## A. レシピで一式を作る（「○○版応援団動画」）
レシピ＝これまでに完成した一式のひな形。`templates/recipes/<名前>/` に台本（横長・ショート）・YouTube投稿文・チャプター・納品ファイル名が入っている。

| レシピ | 中身 | 既定の案内役 |
|---|---|---|
| `ouendan`（応援団動画） | 日本DX地域創生応援団の入会案内。横長93秒（dopa配色・イラスト・チャプター7つ）＋ショート37秒（dopa・効果音・合成BGM）＋横サムネ（hype 型・黄色タグ＋白い極太3行＋案内役）＋縦サムネ（最後の画面）＋ショート表紙＋投稿文 | `suit-woman` |

**「○○版」の○○の読み方**（最初に判断する）
1. ○○が `assets/presenters/` に登録済みのキャラ名 → そのキャラに差し替えて同じ内容で作る（`--presenter ○○`）
2. ○○が未登録で、キャラの名前らしい → 立ち絵シート（5ポーズ）をもらい、[presenter.md](references/presenter.md) の手順で登録してから 1
3. ○○が別の団体・サービス・イベント → URL か資料をもらい、`--prepare` でひな形を置いて台本・投稿文・出典・数字を書き換え（調査と出典のルールは B と同じ）てから本番
4. どれか分からなければユーザーに聞く

```powershell
# 内容そのまま・キャラだけ変える（例: にこる）
node $S\scripts\package.mjs <作業フォルダ> --recipe ouendan --label にこる版 --presenter nicoru
# 内容を書き換えるとき: ひな形を置く → wide/・short/ の shot-script.json と youtube.template.md を直す → 本番
node $S\scripts\package.mjs <作業フォルダ> --recipe ouendan --label ○○版 --prepare
node $S\scripts\package.mjs <作業フォルダ> --recipe ouendan --label ○○版
```
- 作業フォルダの中に `wide/`（横長案件）と `short/`（ショート案件）ができる。すでにある台本は上書きしない
- 流れ: 横長 make → ショート make → 横サムネ → 縦サムネ（still-shot）＋JPG → YouTube投稿文（チャプターは実際の長さから自動）→ 納品
- 納品先の既定: `ダウンロード\<label>応援団動画\`（`--out` で変更）。`--draft` は半分の解像度で試すだけ
- 終わったら **wide/short の review/contact.png・縦横サムネを Read で目視**し、音（声・BGM・口パク）はユーザーに聞いてもらう
- 新しいレシピを足すとき: 完成した案件の shot-script.json を `templates/recipes/<名前>/wide.json`・`short.json` に、投稿文のチャプター部分を `{{CHAPTERS}}` にした `youtube.md`、`recipe.json`（chapters・verticalThumb・deliver）を置く。ouendan を手本にする

## B. 1から作る（各段階を通過してから次へ）

### 1. 企画
テーマ・想定視聴者・伝えたい一言・縦か横か・長さ（ショート30〜60秒）・配色・声を確認。不明なら既定で進めてよい。
```powershell
node $S\scripts\init.mjs <案件フォルダ> --title "題名" --theme navy
```
案件フォルダはユーザーのプロジェクト内に作る。中身: `shot-script.json`, `research.md`, `public/assets/`, `public/audio/`, `out/`, `review/`

### 2. 調査
- **一次情報（公式・官公庁・論文・発表資料）**を優先。`research.md` に「事実・出典タイトル・URL・公開日・確認日」を1行1事実で書く
- 情報が薄い・食い違うときは台本の前にユーザーへ相談

### 3. 素材
| 種類 | 入手 | 台本 |
|---|---|---|
| ユーザー提供の写真・図 | `public/assets/` に置いてもらう | `"credit": "提供：○○"` |
| Webページのスクショ | ブラウザツールで撮影（引用の範囲） | `"credit": "出典：サイト名"` |
| AI生成画像・動画 | `gemini_flash_image_generation` / `imagen_illustration_generation` / `veo_video_generation` スキル | `"ai": true` |
| 素材なし | 文字・数字・図解カットと SVG イラスト（`art`）だけで作る | — |

### 4. 台本（shot-script.json）
[storyboard-guide.md](references/storyboard-guide.md) を読む。1カット＝1メッセージ、最初は30字以内のつかみ、最後は ending。英字・略語は `yomi`、見出しの改行は `\n`、強調は `[ ]`。

### 5. 台本チェック
`node $S\scripts\audit.mjs <案件フォルダ>` — ✖ は必ず直す。△ は理由があれば残してよい。

### 6. 下書き → 目視
`node $S\scripts\make.mjs <案件フォルダ> --draft` → `review/contact.png` を Read。はみ出し・単語途中の折れ・重なり・字幕と本文の重複しすぎ・画像の切れ・コントラストを見る。直したら再実行（音声は変わったカットだけ作り直す）。

### 7. 本番 → 納品
`node $S\scripts\make.mjs <案件フォルダ>` → 数値チェックがすべて ✔、contact.png と表紙を Read、`review/final-check.json` の `visualReview` を `"ok"`・`visualNote` に一言。横長なら `thumb.mjs` でサムネも作る（**型はユーザーの指定がなければ `"layout": "hype"`**：黄色タグ＋白い極太3行＋`[ ]` の語を黄色特大＋赤い筆線＋右に案内役。書き方は [thumbnails.md](references/thumbnails.md)）。`out/` の納品物と投稿前チェック（publish.md 末尾）をユーザーへ。

## スクリプト一覧（`$S\scripts\`）
| コマンド | 役割 |
|---|---|
| `package.mjs <作業> [--recipe] [--label] [--presenter] [--prepare] [--draft] [--out]` | レシピから横長＋ショート＋サムネ＋投稿文の一式を作って納品 |
| `init.mjs <dir> [--title] [--theme] [--force]` | 案件フォルダを作る |
| `audit.mjs <dir>` | 台本チェック（エラーで終了コード1） |
| `voice.mjs <dir> [--provider edge\|sapi\|gemini] [--force]` | ナレーション。無音を詰め -16 LUFS にそろえる |
| `sound.mjs <dir> [--force]` | 効果音とBGMを合成（make が自動で呼ぶ） |
| `render.mjs <dir> [--draft]` | タイミング計算（timeline.json）・口パク計算・書き出し・表紙 |
| `review.mjs <dir>` | 各カットの静止画・一覧画像・数値チェック |
| `deliver.mjs <dir>` | script.md / captions.srt / publish.md / sources.md |
| `make.mjs <dir> [--draft] [--provider] [--force-voice]` | audit→voice→sound→render→review→deliver |
| `thumb.mjs <dir>` | サムネイル（`thumbnail` / `thumbnails` / `shortsThumbnail`） |
| `still-shot.mjs <dir> --shot <id> [--visual-from <台本>:<id>] [--same-color] [--out] [--at]` | 1カットを字幕・進行バーなしで静止画に（縦サムネ用） |
| `cut-poses.py <シート> <出力>` | 立ち絵シートを pose1〜5.png に切り分け（`python -I`） |
| `close-mouth.py <立ち絵フォルダ> [--reuse] [--dry]` | 口を閉じた版を Gemini で作る（`python -I`） |

## 台本の項目
| type | 用途 | visual |
|---|---|---|
| `title` | つかみ・題名 | `kicker`, `heading`, `sub` |
| `points` | 要点（✓） | `heading`, `items`(1〜4, 各12字以内) |
| `steps` | 手順（番号＋矢印） | `heading`, `items`(1〜4) |
| `number` | 数字（カウントアップ） | `heading`, `value`, `unit`, `prefix`, `label`, `note` ＋ `sourceIds` 必須 |
| `image` | 画像（ゆっくり寄る） | `src`, `heading`, `credit`, `ai`, `kenburns`, `fit`, `layout:"full"` |
| `video` | 動画素材（音は消す） | `src`, `heading`, `credit`, `ai`, `layout` |
| `quote` | 引用 | `text`, `by` ＋ `sourceIds` 必須 |
| `compare` | 比較 | `heading`, `left`/`right`: `{label, items(各9字以内)}` |
| `ending` | まとめ＋行動 | `heading`, `sub`, `cta` |

- どの visual にも `art`（動くSVGイラスト）を付けられる: `team`／`crowd`／`trio`／`cityhall`／`company`／`person`／`puzzle`／`form`（`remotion/Art.jsx`）。横は本文の右、縦は案内役がいるときだけその左下。steps には付けない
- カット共通: `id`, `type`, `narration`, `visual`, 任意で `ttsText`, `captions`, `minSec`, `sourceIds`, `cover`, `pose`
- 台本全体: `title`, `series`, `format`（vertical/wide）, `theme`（navy/sunrise/forest/mono/pop/sky）, `style`（normal/dopa）, `voice`, `yomi`, `bgm`, `sfx`, `beatSnap`, `presenter`, `sources`, `publish`, `thumbnail(s)`, `shortsThumbnail`

## 見た目
- **配色**: 5つの濃色系（navy 等）＋明るい `sky`（空色×オレンジ・濃紺文字。募集・案内向け）
- **`"style": "dopa"`**: カットごとに背景色をがらりと変え（6色・白文字）、ストライプと図形が流れ続け、見出しが大きく飛び込む。ショートで最後まで見てもらう型。横長でも使える（入会案内動画で採用）
- **強調 `[ ]`**: 見出し・項目・字幕の一部を accent2 色で弾ませる。読み上げ・SRT・文字数からは自動で外れる。1画面1〜2か所まで
- **横長**: 要点3項目以上は2列、手順は左→右の番号カード、タイトルは右に回転リング。字幕は1行24字まで（縦用の短い塊を2つつなげる）。同じ回を縦横で作るときは案件を分け、`public/audio/` をコピーすると声を作り直さずに済む
- **案内役キャラ**: `presenter` を書くと右下で動く説明役（口パク対応）→ [presenter.md](references/presenter.md)
- 寸法は `remotion/theme.js` の `FORMATS`、各カットは `useLayout()`、カットの見た目は `remotion/scenes.jsx`

## 画面レイアウト
| 縦 1080×1920 | 位置 |
|---|---|
| 本文 | x 80〜1000, y 210〜1040（案内役ありは y 210〜970） |
| 字幕 | y 1090〜1330、1行14字・52px（案内役ありは腰の y 1530〜1650） |
| 避ける | 下 y 1350〜 は題名・チャンネル名、右 x 880〜 かつ y 1050〜 はいいね等のボタン |
| 表紙 | 一覧で上下約180pxが切れる → 題名は y 200〜1720 |

| 横 1920×1080 | 位置 |
|---|---|
| 本文 | x 150〜1770, y 175〜870 |
| 字幕 | y 895〜1040、1行24字・50px |
- 見せたいものは1つにしぼり中央付近に大きく。数字は目安で、小さくまとめるより画面を大きく使う

## 音
| provider | 特徴 | 設定 |
|---|---|---|
| `edge`（既定） | 自然・無料・ネット必須・文章が Microsoft に送られる | `name`: `ja-JP-NanamiNeural`（女性）/ `ja-JP-KeitaNeural`（男性）, `rate`: `+8%〜+12%` |
| `sapi` | Windows標準・オフライン・機械的 | `rate` |
| `gemini` | Gemini TTS（**未検証**）。`.env` の `GEMINI_API_KEY` | `name`: `Kore` など |
- **効果音 `"sfx": true`**: 画面の動きと同じ計算でカット頭 whoosh・項目 pop/pop2・数字 impact・締め riser と sparkle を自動配置
- **BGM 合成 `"bgm": {"generate": "bright"|"calm"|"dopa", "bpm": 110, "volume": 0.35, "duck": 0.5}`**: ダウンロード不要・権利の心配なし。声の間は duck 倍に下げる。合成時は次のカットの頭を拍にそろえる（`"beatSnap": false` で無効）
- 手持ちの曲は `"bgm": {"file": "assets/bgm.mp3", "volume": 0.08, "duck": 0.5}`
- 音量の目安: 声 -16 LUFS、合成BGM volume 0.35 で声の下 約 -33 LUFS（0.12 ではほぼ聞こえなかった）
- 横長の入会案内動画にはユーザーの判断で BGM・効果音を付けていない（ショートのみ付けている）
- Claude は音を聞けない。声・BGM・口パクのタイミングは最後にユーザーに聞いてもらう

## つまずきと対処（実際に起きたもの・対応済み）
| 症状 | 原因 | 対処 |
|---|---|---|
| `No such filter: 'silenceremove'` / `ebur128` / `tile` | Remotion 同梱 FFmpeg は機能を削った版 | silencedetect＋atrim、loudnorm の測定値、ContactSheet で一覧画像 |
| `Failed to launch the browser process! ... ENOENT` | 作業フォルダの `.remotion/` が長いパスで260字制限 | スクリプトは常にスキルフォルダへ chdir |
| 一覧画像が背景だけ | `<Freeze>` の中の `<Sequence>` が切られる | ContactSheet の長さを本編と同じに |
| 字幕・見出しが単語の途中で折れる | 長い塊・固定の文字サイズ | 14字・助詞の後ろで分割、`fitSize` と `\n` |
| 案内役ありの横長で手順カードが「タイ/プ」と折れた | 本文幅を案内役の分だけ減らしていなかった | `fitSize` に実際の `CONTENT_W` を使う |
| 表紙に字幕が出る | renderStill は selectComposition 時の props を使う | 表紙用の props で選び直す（still-shot も同じ） |
| 口が開きっぱなし／元の口が残る | 音量だけの判定／固定位置の貼り戻し | 音の山で判定、差分の重心に貼る（presenter.md） |
| Gemini 403 / 402 | キーのIP制限／クレジット切れ | ユーザーに制限解除・チャージを頼む |
| Edge TTS が失敗 | ネット不通・仕様変更 | 同じ声で3回まで自動再試行。それでも失敗したらネットを確認して再実行。`--provider sapi` は声が変わる（作例とそろわない）ので、使う前にユーザーに確認する |

## 未対応・既知の制限
- 手持ちの曲は拍が分からないので拍合わせは効かない
- 字幕の強調は `[ ]` で指定したところだけ（話している語の自動ハイライトはなし）
- Gemini TTS は未検証
- `.backup-2026-12-12/` は案内役・dopa 追加前のファイルと整理前の SKILL.md（戻すとき用）
