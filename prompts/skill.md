# Claude Code に「動画を作るスキル」として入れる

向いている人: これから何本も作りたい人（Claude Code 向け）

一度入れておくと、次からは「この記事を縦ショートにして」と短く頼むだけで、Claude Code がこの手順で作ります。

## Claude Code 用（```の中をそのまま貼る）

```text
あなたは私のPCで作業する Claude Code です。次の GitHub リポジトリを、Claude Code のスキル「jp_short_video_maker」として入れてください。コマンドはあなたが実行してください。

リポジトリ: https://github.com/MURAIMUNEAKI/movie-skill-nikol

1. node -v（v20 以上が必要）と git --version を実行して結果を教えてください。足りなければ入れ方を示し、了承を得てから入れてください。
2. ホームフォルダの .claude/skills/jp_short_video_maker に clone してください（Windows: %USERPROFILE%\.claude\skills\jp_short_video_maker ／ Mac・Linux: ~/.claude/skills/jp_short_video_maker）。すでにあるときは、消さずに中で git pull してください。
3. そのフォルダで npm ci を実行してください（npm install は使わないでください）。
4. SKILL.md の先頭（name と description）が読めることを確かめてください。
5. 入れ終わったら、次から私がどう頼めばよいか、頼み方の例を3つ教えてください（例：「この記事を縦ショート動画にして」）。

守ること:
- YouTube などへの投稿はしないでください（投稿は私が自分でします）。
- APIキーや .env の中身を表示したり、どこかへ送ったりしないでください。キーが必要なときは、私が自分で .env に書きます。
- このフォルダの外にあるファイルは変更しないでください。
- インストールなど PC の設定を変えることは、内容を説明して私の了承を得てから行ってください。
- 説明は、専門用語をできるだけ使わずに日本語でお願いします。
```
