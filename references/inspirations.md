# 取り入れた考え方の出どころ

## chemny/short-video-maker
段階ゲート（調査→台本→チェック→下書き→目視→本番）・出典必須・目で確かめてから納品、という設計を日本語・Windows向けに作り直したのがこのスキルの土台。

## YouTube「I Gave Claude 7 GitHub Repos. Now It Animates Like a Pro.」の7リポジトリ（2026-12-12 調査）
| リポジトリ | 内容 | 扱い |
|---|---|---|
| Vincentwei1021/video-shotcraft（Apache-2.0） | Remotion の製品紹介動画スキル。ショットレシピ、ビート同期、サウンドデザイン | **考え方を採用**: 効果音は時間表で一元管理して動きのコマに打つ／同じ音の連打を避ける／強い拍に毎回 impact を重ねない／声の下でBGMを下げる。同梱の音源は出どころが一部不明なので取り込まず、自前で合成する |
| lemomo-ai/lemo-opuscar | 99種類の映像スタイル集 | 取り込まない。文書が CC BY-NC（非営利）のため団体・事業の動画に流用しない |
| librosa/librosa | 音楽解析（BPM・拍） | 合成BGMは BPM が分かっているので不要。手持ちの曲に合わせるときの候補 |
| ManimCommunity/manim | 数式・図解アニメ | 算数・統計の解説動画の候補。未導入 |
| patch-gg/pixelfx（MIT） | ドット絵エフェクト | ゲーム向け。未導入 |
| ahujasid/mcp-for-blender（GPL-3.0） | Claude から Blender 操作 | 3D が必要なときの候補 |
| pmndrs/react-three-rapier | 3D物理 | 3D演出の候補。未導入 |

## かぷぷ | Midnight Cupcakes「【Claude Code】AIでショート動画編集！レイアウトで失敗しないコツ」（2026-11-30）
- 見せたいものは1つにしぼり中央付近に大きく／下は題名・チャンネル名、右下はボタンが重なる／サムネ一覧では上下が切れる
- → SKILL.md の「画面レイアウト」と storyboard-guide.md の「最後まで見てもらう工夫」に反映
