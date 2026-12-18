# Claude Code・Codex にスキル「kaisetsu-douga-maker」（解説動画メーカー）として入れる

向いている人: これから何本も作りたい人

一度入れておくと、次からは「kaisetsu-douga-maker スキルで、この記事を縦ショートにして」とスキル名で短く頼むだけで、AI がこの手順で作ります。Claude Code と Codex では入れる場所が違うので、使う方のプロンプトを貼ってください。

## Claude Code 用（```の中をそのまま貼る）

```text
あなたは私のPCで作業する Claude Code です。次の GitHub リポジトリを、Claude Code のスキル「kaisetsu-douga-maker」（解説動画メーカー：日本語の解説動画を作るスキル）として入れてください。コマンドはあなたが実行してください。

リポジトリ: https://github.com/MURAIMUNEAKI/movie-skill-nikol

1. node -v（v20 以上が必要）と git --version を実行して結果を教えてください。足りなければ入れ方を示し、了承を得てから入れてください。
2. ホームフォルダの .claude/skills/kaisetsu-douga-maker（Windows: %USERPROFILE%\.claude\skills\kaisetsu-douga-maker ／ Mac・Linux: ~/.claude/skills/kaisetsu-douga-maker） に clone してください。すでにあるときは、消さずに中で git pull してください。
3. そのフォルダで npm ci を実行してください（npm install は使わないでください。「vulnerabilities」の警告が出ても npm audit fix はしないでください）。PowerShell で「スクリプトの実行が無効」と出たら npm.cmd ci を使ってください。
4. SKILL.md の先頭（name: kaisetsu-douga-maker と description）が読めることを確かめてください。
   以前に別の名前（jp-short-video-maker・jp_short_video_maker など。skills フォルダの各 SKILL.md の description に「Remotion」と「解説」を含むもの）で入れた同じスキルがあれば、場所を教えてください。消すかどうかは私が決めます（勝手に消さないでください）。
5. Claude Code は新しいスキルを次のセッションから読みます。入れ終わったら、私に「新しいセッションを始めると使えます」と伝えてください。
6. 入れ終わったら、次から私がどう頼めばよいか、スキル名を使った頼み方の例を3つ教えてください（例：「/kaisetsu-douga-maker この記事を縦ショート動画にして」）。

守ること:
- YouTube などへの投稿はしないでください（投稿は私が自分でします）。
- APIキーや .env の中身を表示したり、どこかへ送ったりしないでください。キーが必要なときは、私が自分で .env に書きます。
- このフォルダの外にあるファイルは変更しないでください。
- インストールなど PC の設定を変えることは、内容を説明して私の了承を得てから行ってください。
- 説明は、専門用語をできるだけ使わずに日本語でお願いします。
```

## Codex 用（```の中をそのまま貼る）

```text
あなたは私のPCで作業する Codex です。次の GitHub リポジトリを、Codex のスキル「kaisetsu-douga-maker」（解説動画メーカー：日本語の解説動画を作るスキル）として入れてください。コマンドはあなたが実行してください。

リポジトリ: https://github.com/MURAIMUNEAKI/movie-skill-nikol

1. node -v（v20 以上が必要）と git --version を実行して結果を教えてください。足りなければ入れ方を示し、了承を得てから入れてください。
2. ホームフォルダの .agents/skills/kaisetsu-douga-maker（Windows: %USERPROFILE%\.agents\skills\kaisetsu-douga-maker ／ Mac・Linux: ~/.agents/skills/kaisetsu-douga-maker） に clone してください。すでにあるときは、消さずに中で git pull してください。
   この場所は作業フォルダの外なので、サンドボックスで書き込めないときは私に許可を求めてください。
3. そのフォルダで npm ci を実行してください（npm install は使わないでください。「vulnerabilities」の警告が出ても npm audit fix はしないでください）。PowerShell で「スクリプトの実行が無効」と出たら npm.cmd ci を使ってください。
4. SKILL.md の先頭（name: kaisetsu-douga-maker と description）が読めることを確かめてください。
   以前に別の名前（jp-short-video-maker・jp_short_video_maker など。skills フォルダの各 SKILL.md の description に「Remotion」と「解説」を含むもの）で入れた同じスキルがあれば、場所を教えてください。消すかどうかは私が決めます（勝手に消さないでください）。
5. Codex は新しいスキルをふつうは自動で見つけます。入れ終わったら、/skills（または $ を入力）でスキル一覧に kaisetsu-douga-maker が出るか確かめる方法を私に教えてください。出ないときは Codex を開き直すよう伝えてください。
6. 入れ終わったら、次から私がどう頼めばよいか、スキル名を使った頼み方の例を3つ教えてください（例：「$kaisetsu-douga-maker この記事を縦ショート動画にして」）。

守ること:
- YouTube などへの投稿はしないでください（投稿は私が自分でします）。
- APIキーや .env の中身を表示したり、どこかへ送ったりしないでください。キーが必要なときは、私が自分で .env に書きます。
- このフォルダの外にあるファイルは変更しないでください。
- インストールなど PC の設定を変えることは、内容を説明して私の了承を得てから行ってください。
- 説明は、専門用語をできるだけ使わずに日本語でお願いします。
```
