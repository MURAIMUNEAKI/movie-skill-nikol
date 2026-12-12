# Node.js・Git を AI に入れてもらう（準備だけ）

向いている人: Node.js や Git が入っているか分からない人

動画を作る前に、道具がそろっているかを AI に確かめてもらい、無ければ入れてもらいます。どのプロンプトにも同じ確認が入っているので、この手順は飛ばしてもかまいません。先に準備だけ済ませたいときに使います。

## Claude Code 用（```の中をそのまま貼る）

```text
あなたは私のPCで作業する Claude Code です。これから日本語の解説動画を作るので、その準備として Node.js（v20 以上）・Git・Git LFS を使える状態にしてください。私はコマンドに詳しくないので、あなたが実行してください。

1. 私のPCの OS（Windows・Mac・Linux）を確かめ、次を実行して結果を表で教えてください: node -v ／ npm -v ／ git --version ／ git lfs version
2. 足りないもの・古いもの（Node.js が v19 以下）があれば、何を・どうやって入れるかを説明し、私の了承を得てから入れてください。
   - Windows: winget install --id OpenJS.NodeJS.LTS -e と winget install --id Git.Git -e（Git for Windows には Git LFS も入っています）。winget が無いときは、公式サイト（https://nodejs.org/ja ・ https://git-scm.com/downloads ）からインストーラーを取る方法を案内してください。
   - Mac: Homebrew（brew）があれば brew install node git git-lfs。Homebrew が無いときは、公式サイトのインストーラー（.pkg）を私が開く方法を案内してください。
   - Linux: ディストリビューションのパッケージ管理（apt など）。sudo が要るときは、私にコマンドを示して実行してもらってください。
3. インストール中に、Windows で「このアプリがデバイスに変更を加えることを許可しますか？」と出たら、私に「はい」を押すよう伝えて待ってください。Mac のパスワードなど、パスワードは私に聞かず、入力もしないでください（私が自分で入力します）。
4. 入れた直後は、今のターミナルが新しい道具を見つけられないことがあります。Windows の PowerShell なら $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User') で読み直してから、もう一度 node -v などを確かめてください。それでも見つからないときは、私に「Claude Code を閉じて開き直してください」と伝えてください（開き直したら、この続きから進めてください）。
5. Git LFS を使えるように、git lfs install を1回実行してください。
6. PowerShell で npm が「スクリプトの実行が無効」と出る場合は、設定を変えずに npm.cmd を使えば動くことを確かめてください（例: npm.cmd -v）。
7. 最後に、4つの道具の版を表にして、準備ができたかどうかを教えてください。
※ インストールなど PC に変更を加えるコマンドは、実行の前に私の許可を求めてください。

守ること:
- YouTube などへの投稿はしないでください（投稿は私が自分でします）。
- APIキーや .env の中身を表示したり、どこかへ送ったりしないでください。キーが必要なときは、私が自分で .env に書きます。
- このフォルダの外にあるファイルは変更しないでください。
- インストールなど PC の設定を変えることは、内容を説明して私の了承を得てから行ってください。
- 説明は、専門用語をできるだけ使わずに日本語でお願いします。
```

## Codex 用（```の中をそのまま貼る）

```text
あなたは私のPCで作業する Codex です。これから日本語の解説動画を作るので、その準備として Node.js（v20 以上）・Git・Git LFS を使える状態にしてください。私はコマンドに詳しくないので、あなたが実行してください。

1. 私のPCの OS（Windows・Mac・Linux）を確かめ、次を実行して結果を表で教えてください: node -v ／ npm -v ／ git --version ／ git lfs version
2. 足りないもの・古いもの（Node.js が v19 以下）があれば、何を・どうやって入れるかを説明し、私の了承を得てから入れてください。
   - Windows: winget install --id OpenJS.NodeJS.LTS -e と winget install --id Git.Git -e（Git for Windows には Git LFS も入っています）。winget が無いときは、公式サイト（https://nodejs.org/ja ・ https://git-scm.com/downloads ）からインストーラーを取る方法を案内してください。
   - Mac: Homebrew（brew）があれば brew install node git git-lfs。Homebrew が無いときは、公式サイトのインストーラー（.pkg）を私が開く方法を案内してください。
   - Linux: ディストリビューションのパッケージ管理（apt など）。sudo が要るときは、私にコマンドを示して実行してもらってください。
3. インストール中に、Windows で「このアプリがデバイスに変更を加えることを許可しますか？」と出たら、私に「はい」を押すよう伝えて待ってください。Mac のパスワードなど、パスワードは私に聞かず、入力もしないでください（私が自分で入力します）。
4. 入れた直後は、今のターミナルが新しい道具を見つけられないことがあります。Windows の PowerShell なら $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User') で読み直してから、もう一度 node -v などを確かめてください。それでも見つからないときは、私に「Codex を閉じて開き直してください」と伝えてください（開き直したら、この続きから進めてください）。
5. Git LFS を使えるように、git lfs install を1回実行してください。
6. PowerShell で npm が「スクリプトの実行が無効」と出る場合は、設定を変えずに npm.cmd を使えば動くことを確かめてください（例: npm.cmd -v）。
7. 最後に、4つの道具の版を表にして、準備ができたかどうかを教えてください。
※ winget や brew によるインストールは、サンドボックスの外での実行とネットが必要です。実行の前に、何をするかを書いて私の許可を求めてください。

守ること:
- YouTube などへの投稿はしないでください（投稿は私が自分でします）。
- APIキーや .env の中身を表示したり、どこかへ送ったりしないでください。キーが必要なときは、私が自分で .env に書きます。
- このフォルダの外にあるファイルは変更しないでください。
- インストールなど PC の設定を変えることは、内容を説明して私の了承を得てから行ってください。
- 説明は、専門用語をできるだけ使わずに日本語でお願いします。
```
