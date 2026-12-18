# movie-skill-nikol

日本語の解説・案内動画を [Remotion](https://www.remotion.dev/) で作る **Claude Code スキル**と、その作例「応援団動画」の一式です。

## まず読む：AI に1文で取り込んでもらう

**最初の1回だけ**、Claude Code や Codex などの AI に次の1文を貼って頼みます。

```text
この解説動画メーカーのgithubを見て https://github.com/MURAIMUNEAKI/movie-skill-nikol スキルを取り込んで
```

**そのあとは1行で頼むだけ**です（〇〇を作りたい内容に書き換えます）。

```text
解説動画メーカーのスキルで、〇〇の解説動画を作って
```

頼み方の例:
- `解説動画メーカーのスキルで、この記事 https://… を縦ショート動画にして`
- `解説動画メーカーのスキルで、マイナンバーカードの申請方法を横長の解説動画にして`
- `解説動画メーカーのスキルで、応援団動画を作って`（作例とまったく同じ一式）

### AI へ：「スキルを取り込んで」と頼まれたときの手順

このリポジトリは、そのまま1つのスキル（名前 `kaisetsu-douga-maker`・本体は直下の [SKILL.md](SKILL.md)）です。**この節だけで取り込めます**（[prompts/skill.md](prompts/skill.md) は同じ内容を人が貼る用にしたものです）。別の場所に clone して読む必要はありません。この README を読んだら、次の 2 で置き場所へ直接 clone してください。

1. `node -v`（v20 以上）・`git --version` を確かめる。足りなければ入れ方を説明し、ユーザーの了承を得てから入れる（Windows は `winget install --id OpenJS.NodeJS.LTS -e` と `winget install --id Git.Git -e`。詳しくは [prompts/setup.md](prompts/setup.md)）
2. 置き場所に clone する。すでにあれば消さずに `git pull`
   - Claude Code: `~/.claude/skills/kaisetsu-douga-maker`（Windows は `%USERPROFILE%\.claude\skills\kaisetsu-douga-maker`）
   - Codex: `~/.agents/skills/kaisetsu-douga-maker`
   - 作例の動画（`examples/` の mp4・約96MB）はスキルの動作に不要です。Git LFS が入っている PC では、取らずに clone すると速く終わります: Git Bash / macOS は `GIT_LFS_SKIP_SMUDGE=1 git clone …`、PowerShell は `$env:GIT_LFS_SKIP_SMUDGE=1; git clone …`
3. そのフォルダで `npm ci`（`npm install` は使わない。PowerShell で「スクリプトの実行が無効」と出たら `npm.cmd ci`）。Remotion 4.0.549・React・音声合成（msedge-tts）がここで入る。FFmpeg と Chrome Headless Shell は Remotion が用意するので別に入れない
   - 「○ vulnerabilities」の警告が出ても、そのままでかまいません。**`npm audit fix` は実行しない**（固定した版が変わり、作例と同じ動画にならなくなります）
4. `SKILL.md` の先頭に `name: kaisetsu-douga-maker` と `description` があることを確かめる（例: `head -3 SKILL.md`）。あわせて `node -e "console.log(require('remotion/package.json').version)"` が `4.0.549` を返すことを確かめる
5. **古い版が残っていないか確かめる。** 同じスキルを以前に別の名前で入れていると、同じ頼み方に2つのスキルが反応します。`~/.claude/skills/` と `~/.agents/skills/` の各フォルダの `SKILL.md` を見て、description に「Remotion」と「解説」「ショート動画」を含むもの（例: `jp-short-video-maker`・`jp_short_video_maker`）があれば、場所をユーザーに伝える。**消すかどうかはユーザーが決める**（勝手に消さない）
6. ユーザーに次の3点を伝える
   - 新しいセッションを始めると使えること（Claude Code はスキルを次のセッションから読みます）
   - 頼み方の例を3つ（上の「頼み方の例」か、`/kaisetsu-douga-maker この記事を縦ショート動画にして` のようなスキル名つき）
   - 最初の書き出しのときだけ、描画用ブラウザ（約130MB）を自動で取ってくるのでインターネットが必要なこと

守ること: 投稿はしない／APIキーや `.env` を表示しない／インストールなど PC の設定を変える前に了承を得る（[AGENTS.md](AGENTS.md)）。

ナレーションの声は Edge TTS（ja-JP-NanamiNeural・インターネットが必要・APIキー不要）です。台本の文を Microsoft に送るので、社外秘の台本は Windows の音声（`--provider sapi`・オフライン）を使います。

Remotion の書き方そのもの（新しいカットやアニメーションを足すとき）は、Remotion 公式のエージェント用スキル [remotion-dev/skills](https://github.com/remotion-dev/skills)（説明: [Remotion Agent Skills](https://www.remotion.dev/docs/agents/skills)）も参考になります。このスキルを動かすだけなら入れなくてかまいません。入れるときは `npx skills add remotion-dev/skills` です（ユーザーの了承を得てから）。

- 縦ショート（1080×1920）と横長（1920×1080）の両方
- 9種のカット・6配色・派手モード（dopa）・動くSVGイラスト
- 右下で動く**案内役キャラクター（口パクつき）**
- 効果音とBGMをその場で合成（音源のダウンロード不要）
- 横サムネ・縦サムネ・ショートの表紙・YouTube投稿文（チャプター自動）・字幕SRT

`examples/ouendan/` に完成品が入っています。下の手順で、**同じ動画を自分のPCで作り直せます。**

| 完成品 | ファイル |
|---|---|
| 横長の入会案内動画（93.6秒） | `examples/ouendan/入会案内動画_カラフル版_1920x1080.mp4` |
| ショート（37.0秒・口パク） | `examples/ouendan/ショート_案内役つき_口パク_1080x1920.mp4` |
| 横サムネ／縦サムネ／ショート表紙 | `examples/ouendan/*.png` |
| YouTube投稿文・ショート投稿文・字幕 | `examples/ouendan/*.md`, `*.srt` |

## いちばん簡単な使い方：AI にプロンプトを貼る

ターミナルでコマンドを打たなくても、**Claude Code や Codex にプロンプトを貼るだけ**で作れます。AI が clone・準備・書き出し・確認まで実行します。

1. 空のフォルダ（例: `C:\video`）で Claude Code か Codex を開く
2. [prompts/](prompts/) のプロンプト（またはサイトのコピーボタン）から、使う AI に合わせて「Claude Code 用」か「Codex 用」を選んで貼る
3. AI に聞かれたら答える（インストールやネットの利用の許可など）

| プロンプト | 内容 |
|---|---|
| [same.md](prompts/same.md) | 作例とまったく同じ一式を作る |
| [own.md](prompts/own.md) | 自分の内容で動画を作る |
| [chara.md](prompts/chara.md) | 案内役キャラを自分のキャラに替える |
| [skill.md](prompts/skill.md) | Claude Code・Codex のスキルとして入れる |
| [setup.md](prompts/setup.md) | Node.js・Git を AI に入れてもらう（準備だけ） |

確認：空のフォルダで Codex に same.md のプロンプトを貼っただけで、約13分で13ファイルができ、コマンドで作ったものとバイト単位で同じ動画・サムネイルになりました（2026年12月13日）。

確認：2026年12月18日に、Claude Code に冒頭の「取り込んで」の1文だけを渡して新しい場所へ取り込み、そのフォルダで応援団動画の一式を作りました（約26分）。台本・字幕・投稿文は作例と同じ内容、動画は長さ（93.61秒／37.01秒）と音量が同じで、見た目も作例と区別がつきません（PSNR 約38dB）。動画ファイルのバイト列は、描画用ブラウザの版や圧縮のわずかな差で一致しないことがあります。

AI への決まり（声を変えない・投稿しない・APIキーを表示しない など）は [AGENTS.md](AGENTS.md) に書いてあり、Codex は自動で読みます（Claude Code は CLAUDE.md 経由で読みます）。

## 必要なもの

- **Node.js 20 以上**（Node 22 で確認）
- Windows / macOS / Linux
- インターネット（初回の書き出しで Remotion が Chrome Headless Shell 約130MB を自動で取ってきます）
- **Git LFS**（動画ファイル `*.mp4` は LFS で保存しています。作例の動画を見たいときに必要）

Remotion は `npm ci` で入ります（版は 4.0.549 に固定）。Remotion の GitHub を別に clone する必要はありません。FFmpeg も Remotion 同梱のものを使うので入れなくてかまいません。

## 同じ動画を作る（3ステップ）

```bash
git clone https://github.com/MURAIMUNEAKI/movie-skill-nikol.git
cd movie-skill-nikol
npm ci
node scripts/package.mjs work --recipe ouendan --out work/納品
```

- `work/wide/`（横長）と `work/short/`（ショート）に案件ができ、横長→ショート→横サムネ→縦サムネ→投稿文の順に作ります（数分〜十数分）
- できあがりは `work/納品/` に入ります。`examples/ouendan/` と見比べてください
- ナレーションの声・効果音・BGMは録音済みのもの（`templates/recipes/ouendan/audio/`）を使うので、音声合成サービスには何も送りません
- 文字は同梱の Noto Sans JP で描くので、OS が違っても同じ字形になります

`npm run ouendan` でも同じことができます。

- **`npm install` ではなく `npm ci`** を使ってください（`package-lock.json` どおりの版が入り、だれのPCでも同じ部品になります）
- 横長の台本チェックで `△ BGMも効果音もありません` と出ますが、作例は声だけの作りなので問題ありません
- `--out` を省くと、できあがりは PC の「ダウンロード」フォルダに入ります
- 作業フォルダ（`work`）に台本がすでにあると上書きしません。最初からやり直すときは `work` を消してください
- Windows では `C:\video` のような短いパスに clone してください（深い場所だと 260 文字制限で描画用ブラウザが起動できないことがあります）
- 手順をくわしく画像つきで説明したサイト: https://digital-supporter.net/mirai-ai/movie-maker/

## 声をそろえる（だれが作っても同じ声）

ナレーションは **Microsoft Edge の音声合成「ja-JP-NanamiNeural」（女性）** に統一しています。

- **応援団動画をそのまま作るとき**：録音済みの声（`templates/recipes/ouendan/audio/`）を使います。作例とまったく同じ声で、音声合成サービスには何も送りません
- **台本の文章を変えたとき**：変えたカットだけ、同じ設定（声の名前と話す速さ）で作り直します。2026年12月12日に、同じ文章をゼロから作り直して録音と比べました。5カットとも長さはサンプル単位で一致し、波形の相関は 0.9999 でした（差は約1％で、圧縮によるもの）。同じ設定なら、だれのPCでも同じ声になります
- 声の設定は各台本（`shot-script.json`）の `voice` に書きます。横長は `"rate": "+8%"`、ショートは `"+12%"` です。**変えると声や速さが作例とずれます**
- 標準と違う声を使うと、作るときに「△ 標準の声と違う声で作ります」と表示されます
- 通信が一時的に切れたときは、同じ声のまま3回まで自動で再試行します。それでも失敗したら止まります（Windows の別の声に勝手に切り替わることはありません）
- 作った声は `public/audio/` に保存され、文章と設定が同じ間は再利用されます。**後で必ず同じ声で作り直したい動画は、`public/audio/` も一緒に保存しておいてください**（Microsoft 側で声が更新される可能性に備えるため）

## キャラクターを差し替える（例: 「にこる版」）

1. 白背景に5ポーズを横に並べた立ち絵シートを用意（1 手を組む／2 手で案内／3 資料を抱える／4 グッド／5 マイク）
2. 切り分け: `python scripts/cut-poses.py <シート画像> assets/presenters/nicoru`
3. 口パク用の「口を閉じた絵」を作る: `python scripts/close-mouth.py assets/presenters/nicoru`
4. 一式を作る: `node scripts/package.mjs work-nicoru --recipe ouendan --label にこる版 --presenter nicoru --out work-nicoru/納品`

- 手順2・3は Python 3 と Pillow（`pip install pillow`）が必要です
- 手順3は Gemini API（gemini-3.1-flash-image）を使います。スキルフォルダに `.env` を作り `GEMINI_API_KEY=...` を書いてください（**`.env` は Git に入れないこと**。`.gitignore` 済み）
- 手順3を飛ばすと、口は動かずに作ります
- 内容（団体名・数字・ナレーション）を変えるときは `--prepare` でひな形だけ置き、`work/wide/shot-script.json`・`work/short/shot-script.json`・`work/youtube.template.md` を書き換えてから `--prepare` なしで流します。書き換えたカットの声だけ Edge TTS で作り直します（このとき文章が Microsoft に送られます）

## スキル「kaisetsu-douga-maker」（解説動画メーカー）として使う

スキルの名前は `kaisetsu-douga-maker`（解説動画メーカー）です。入れた後は、Claude Code なら `/kaisetsu-douga-maker この記事を縦ショートにして`、Codex なら `$kaisetsu-douga-maker この記事を縦ショートにして` のように、スキル名で呼んで頼みます（以前の名前 jp-short-video-maker で入れていても中身は同じです）。

このフォルダを `~/.claude/skills/kaisetsu-douga-maker` に置き、そこで `npm ci` してください。Claude Code に「ショート動画を作って」「○○版応援団動画を作って」と頼むと `SKILL.md` の手順で動きます。

```bash
git clone https://github.com/MURAIMUNEAKI/movie-skill-nikol.git ~/.claude/skills/kaisetsu-douga-maker
cd ~/.claude/skills/kaisetsu-douga-maker && npm ci
```

Codex では置き場所が `~/.agents/skills/kaisetsu-douga-maker` になります（中身は同じ）。どちらも [prompts/skill.md](prompts/skill.md) のプロンプトを貼れば、AI が入れてくれます。

```bash
git clone https://github.com/MURAIMUNEAKI/movie-skill-nikol.git ~/.agents/skills/kaisetsu-douga-maker
cd ~/.agents/skills/kaisetsu-douga-maker && npm ci
```

## フォルダの中身

| 場所 | 中身 |
|---|---|
| `SKILL.md` | スキルの手順書（Claude Code が読む） |
| `references/` | 台本の書き方・案内役キャラ・サムネイルの詳しい資料 |
| `scripts/` | 台本チェック・音声・書き出し・サムネ・一括作成（`package.mjs`）など |
| `remotion/` | 動画の見た目（Remotion のコンポーネント）と同梱フォント |
| `templates/recipes/ouendan/` | 応援団動画のひな形（台本・投稿文・録音済みの音） |
| `assets/presenters/suit-woman/` | 案内役キャラの立ち絵（5ポーズ＋口を閉じた版） |
| `examples/ouendan/` | 完成品 |

## 権利・ライセンスについて

- **キャラクター画像（`assets/presenters/`）と作例の動画・画像（`examples/`）の権利は作者に帰属します。** 無断での転用・再配布はしないでください
- 動画の内容は「一般社団法人 日本DX地域創生応援団」の入会ページ（https://digital-supporter.net/join/ 、2026年12月12日確認）をもとにしています
- 同梱フォント `remotion/fonts/NotoSansJP-VF.ttf` は SIL Open Font License 1.1 です（`remotion/fonts/OFL.txt`）
- **Remotion** は独自のライセンスです。個人・3人以下の会社・非営利団体などは無料、それ以外の会社は有料の会社ライセンスが必要です。使う前に https://www.remotion.dev/license を確認してください
- ナレーションは Microsoft Edge の音声合成（ja-JP-NanamiNeural）で作ったものです
