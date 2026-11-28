# ドキュメント

## 計画
スケジュールと進み具合。

| ファイル | 内容 |
|---|---|
| [milestones.md](milestones.md) | マイルストーン（M1〜M5）と期日 |
| [wbs.csv](wbs.csv) | WBS（作業の一覧と予定工数）。元データはスプレッドシート |

## 設計
アプリ全体の構成から、データの細部へ。

| ファイル | 内容 |
|---|---|
| [system-architecture.drawio.svg](system-architecture.drawio.svg) | システム構成図。アプリを作る部品と、部品どうしの通信 |
| [table-definition.md](table-definition.md) | テーブル定義書。DB の各列のルール |
| [er-diagram.md](er-diagram.md) | ER 図。テーブルどうしのつながり（テーブル定義書を図にしたもの） |
| [class-design.md](class-design.md) | クラス設計。バックエンドで使うデータの形（モデル）と、DB を操作する関数 |
| [screen-transition.drawio.svg](screen-transition.drawio.svg) | 画面遷移図。画面の状態と、どの操作でどう変わるか |
| [sequence.md](sequence.md) | シーケンス図。画面の操作のとき、ブラウザ・FastAPI・SQLite の間で何が行われるか |

## 振り返り・学習
| ファイル | 内容 |
|---|---|
| [retrospectives/](retrospectives/) | 週・月の振り返り |
| [notes/](notes/) | 学習メモ。作業中に分からなかったことと、分かったこと |
| [notes/syntax-cheatsheet.md](notes/syntax-cheatsheet.md) | 書き方の早見表。JSON・SQL・Python の違い |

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