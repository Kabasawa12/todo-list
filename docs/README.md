# ドキュメント

| ファイル | 内容 |
|---|---|
| [milestones.md](milestones.md) | マイルストーン（M1〜M5）と期日 |
| [wbs.csv](wbs.csv) | WBS（作業の一覧と予定工数）。元データはスプレッドシート |
| [retrospectives/](retrospectives/) | 週・月の振り返り |
| [system-architecture.drawio.svg](system-architecture.drawio.svg) | システム構成図（VS Code の Draw.io Integration で編集できる） |

## システム構成図

![システム構成図](system-architecture.drawio.svg)

※ 今の backend は Todo をメモリ上のリストに保存している。SQLite につなぐのは TODOLIST-20 で行う。

## ガントチャート

![ガントチャート](gantt.png)

| 色 | 意味 |
|---|---|
| 薄い青 | 予定期間（Jira の開始日〜期限） |
| 濃い青 | 予定どおりに作業した日 |
| 薄い緑 | 予定の期間の外で作業した日 |
| 濃い紺（時刻あり） | Google カレンダーの作業予定（開始時刻） |
| グレー | 年末年始の休み（12/27〜1/3） |

元データはスプレッドシート。画像は手動で撮り直して更新する。