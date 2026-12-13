# 案内役キャラを自分のキャラに替える（口パク付き）

向いている人: 作例のキャラの代わりに自分のキャラを使いたい人

キャラの立ち絵シート（白背景に5ポーズ横並び）の場所と、キャラの名前を書き換えてから貼ります。口パク用の絵を作る手順だけ Gemini の APIキーが要り、それは自分で .env に書きます。

## Claude Code 用（```の中をそのまま貼る）

```text
あなたは私のPCで作業する Claude Code です。スキル「kaisetsu-douga-maker」（解説動画メーカー）を使って、応援団動画の右下の案内役キャラクターを私のキャラに替えた一式を作ってください。コマンドはあなたが実行してください。

スキルの中身（GitHub）: https://github.com/MURAIMUNEAKI/movie-skill-nikol
（スキルをまだ入れていなくても、下の手順で GitHub から取ってきて使えます）

■ 私のキャラ（私が書きます）
- 立ち絵シートの場所: 【例：C:\Users\私\Pictures\nicoru-sheet.png】（白い背景に、左から 1手を組む／2手で案内／3資料を抱える／4グッド／5マイク の5ポーズが横に並んだ画像）
- キャラの名前（半角英数字）: 【例：nicoru】
- 動画に付ける呼び名: 【例：にこる版】

■ 準備（すでに済んでいれば飛ばしてかまいません）
1. 次を実行して、結果を教えてください: node -v（v20 以上が必要）／ git --version ／ git lfs version
   - Node.js が無い・v19 以下なら、入れ方を示し、了承を得てから入れてください（Windows: winget install OpenJS.NodeJS.LTS ／ Mac: brew install node）。入れた後は、新しいターミナルで node -v を確かめ直してください。
   - Git LFS は無くても進めてかまいません（作例の動画ファイルが見られないだけです）。
2. 今いるフォルダの場所を確かめてください。パスが長い（目安 80 文字以上）・OneDrive で同期している・日本語や空白が多いときは、C:\video（Mac/Linux は ~/video）のような短い場所を作ってそこで作業するよう、私に提案してください。
3. 今いるフォルダに https://github.com/MURAIMUNEAKI/movie-skill-nikol を clone してください。すでに movie-skill-nikol フォルダがあるときは、消さずに中で git pull して最新にしてください。
4. clone したフォルダの AGENTS.md・README.md・SKILL.md（スキル「kaisetsu-douga-maker」の手順書）を読み、そこに書かれた決まりに従ってください。
5. そのフォルダで npm ci を実行してください（npm install は部品の版が変わるので使わないでください）。PowerShell で「スクリプトの実行が無効」と出たら npm.cmd ci を使ってください。
■ Claude Code での進め方
- 動画の書き出しは10〜20分かかります。node scripts/package.mjs や make.mjs のような長いコマンドは、途中で打ち切られないようバックグラウンドで実行し、終わるまで待ってから結果を確かめてください。
- 画像（contact.png・表紙・サムネイル）は、ファイルを読み込んで自分の目で確かめてください。
- コマンドの実行に私の許可が要るときは、何をするコマンドかを一言そえて聞いてください。

■ 作る
6. Python 3 と Pillow が使えるか確かめてください（無ければ了承を得てから pip install pillow）。Mac では python3 / pip3 を使ってください。
7. 立ち絵を切り分けてください: python scripts/cut-poses.py <立ち絵シートの場所> assets/presenters/<キャラの名前>
   できた pose1.png〜pose5.png を画像として見て、1人ずつきれいに切れているか確かめてください。
8. 口パク用の「口を閉じた絵」を作ります。この手順は Gemini の APIキーが必要です。
   - movie-skill-nikol フォルダに .env があり GEMINI_API_KEY が書かれているかだけ確かめてください（中身は表示しないでください）。
   - 無ければ、私に「movie-skill-nikol フォルダに .env というファイルを作り、GEMINI_API_KEY=自分のキー と1行書いてください」と頼み、私が書き終えるまで待ってください。キーを私に聞いたり、チャットに貼るよう求めたりしないでください。
   - 私が「口パクなしでよい」と言ったら、この手順は飛ばしてください。
   - 準備ができたら: python scripts/close-mouth.py assets/presenters/<キャラの名前>
   - できた pose1-closed.png〜pose5-closed.png を見て、口以外が変わっていないか確かめてください。
9. 一式を作ってください（10〜20分）:
   node scripts/package.mjs work-<キャラの名前> --recipe ouendan --label <呼び名> --presenter <キャラの名前> --out work-<キャラの名前>/納品
   台本と声の設定は変えないでください（声は作例と同じになります）。
10. 数値チェックがすべて ✔ か、work-<キャラの名前>/wide/review/contact.png と short/review/contact.png を見てキャラがきれいに出ているかを確かめ、納品フォルダを開いてください。

■ 知っておいてほしいこと
- キャラの絵は、私が使う権利を持っているものです。作例のキャラ（suit-woman）の絵を、私の動画に使わないでください。

守ること:
- YouTube などへの投稿はしないでください（投稿は私が自分でします）。
- APIキーや .env の中身を表示したり、どこかへ送ったりしないでください。キーが必要なときは、私が自分で .env に書きます。
- このフォルダの外にあるファイルは変更しないでください。
- インストールなど PC の設定を変えることは、内容を説明して私の了承を得てから行ってください。
- 説明は、専門用語をできるだけ使わずに日本語でお願いします。
```

## Codex 用（```の中をそのまま貼る）

```text
あなたは私のPCで作業する Codex です。スキル「kaisetsu-douga-maker」（解説動画メーカー）を使って、応援団動画の右下の案内役キャラクターを私のキャラに替えた一式を作ってください。コマンドはあなたが実行してください。

スキルの中身（GitHub）: https://github.com/MURAIMUNEAKI/movie-skill-nikol
（スキルをまだ入れていなくても、下の手順で GitHub から取ってきて使えます）

■ 私のキャラ（私が書きます）
- 立ち絵シートの場所: 【例：C:\Users\私\Pictures\nicoru-sheet.png】（白い背景に、左から 1手を組む／2手で案内／3資料を抱える／4グッド／5マイク の5ポーズが横に並んだ画像）
- キャラの名前（半角英数字）: 【例：nicoru】
- 動画に付ける呼び名: 【例：にこる版】

■ 準備（すでに済んでいれば飛ばしてかまいません）
1. 次を実行して、結果を教えてください: node -v（v20 以上が必要）／ git --version ／ git lfs version
   - Node.js が無い・v19 以下なら、入れ方を示し、了承を得てから入れてください（Windows: winget install OpenJS.NodeJS.LTS ／ Mac: brew install node）。入れた後は、新しいターミナルで node -v を確かめ直してください。
   - Git LFS は無くても進めてかまいません（作例の動画ファイルが見られないだけです）。
2. 今いるフォルダの場所を確かめてください。パスが長い（目安 80 文字以上）・OneDrive で同期している・日本語や空白が多いときは、C:\video（Mac/Linux は ~/video）のような短い場所を作ってそこで作業するよう、私に提案してください。
3. 今いるフォルダに https://github.com/MURAIMUNEAKI/movie-skill-nikol を clone してください。すでに movie-skill-nikol フォルダがあるときは、消さずに中で git pull して最新にしてください。
4. clone したフォルダの AGENTS.md・README.md・SKILL.md（スキル「kaisetsu-douga-maker」の手順書）を読み、そこに書かれた決まりに従ってください。
5. そのフォルダで npm ci を実行してください（npm install は部品の版が変わるので使わないでください）。PowerShell で「スクリプトの実行が無効」と出たら npm.cmd ci を使ってください。
■ Codex での進め方
- 動画の書き出しは10〜20分かかります。node scripts/package.mjs や make.mjs のような長いコマンドは、待ち時間の上限を30分（1800000ミリ秒）以上にして実行し、途中で打ち切られたら同じコマンドを再実行してください（できた分は再利用されます）。
- git clone・npm ci・声づくり・描画用ブラウザのダウンロードにはネットが要ります。サンドボックスでネットが止められているときは、私に許可を求めてください。
- サンドボックスの都合で npm のキャッシュに書けない（EPERM などの権限エラー）ときは、PC の設定は変えずに、環境変数 npm_config_cache を作業フォルダ内の .npm-cache にして npm ci をやり直してください。
- 画像（contact.png・表紙・サムネイル）は、画像を見る機能があれば開いて確かめてください。無ければ、ファイルの場所を私に伝えて、見てもらってください。

■ 作る
6. Python 3 と Pillow が使えるか確かめてください（無ければ了承を得てから pip install pillow）。Mac では python3 / pip3 を使ってください。
7. 立ち絵を切り分けてください: python scripts/cut-poses.py <立ち絵シートの場所> assets/presenters/<キャラの名前>
   できた pose1.png〜pose5.png を画像として見て、1人ずつきれいに切れているか確かめてください。
8. 口パク用の「口を閉じた絵」を作ります。この手順は Gemini の APIキーが必要です。
   - movie-skill-nikol フォルダに .env があり GEMINI_API_KEY が書かれているかだけ確かめてください（中身は表示しないでください）。
   - 無ければ、私に「movie-skill-nikol フォルダに .env というファイルを作り、GEMINI_API_KEY=自分のキー と1行書いてください」と頼み、私が書き終えるまで待ってください。キーを私に聞いたり、チャットに貼るよう求めたりしないでください。
   - 私が「口パクなしでよい」と言ったら、この手順は飛ばしてください。
   - 準備ができたら: python scripts/close-mouth.py assets/presenters/<キャラの名前>
   - できた pose1-closed.png〜pose5-closed.png を見て、口以外が変わっていないか確かめてください。
9. 一式を作ってください（10〜20分）:
   node scripts/package.mjs work-<キャラの名前> --recipe ouendan --label <呼び名> --presenter <キャラの名前> --out work-<キャラの名前>/納品
   台本と声の設定は変えないでください（声は作例と同じになります）。
10. 数値チェックがすべて ✔ か、work-<キャラの名前>/wide/review/contact.png と short/review/contact.png を見てキャラがきれいに出ているかを確かめ、納品フォルダを開いてください。

■ 知っておいてほしいこと
- キャラの絵は、私が使う権利を持っているものです。作例のキャラ（suit-woman）の絵を、私の動画に使わないでください。

守ること:
- YouTube などへの投稿はしないでください（投稿は私が自分でします）。
- APIキーや .env の中身を表示したり、どこかへ送ったりしないでください。キーが必要なときは、私が自分で .env に書きます。
- このフォルダの外にあるファイルは変更しないでください。
- インストールなど PC の設定を変えることは、内容を説明して私の了承を得てから行ってください。
- 説明は、専門用語をできるだけ使わずに日本語でお願いします。
```
