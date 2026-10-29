---
name: self-review
description: review-loop/prompt/review-prompt.md の現行プロンプトで、現在のブランチ（または指定PR）をセルフレビューし、指摘ID付きで PR コメントに投稿する。PR を作った後、マージ前に使う。
---

# セルフレビュー

引数: PR番号（省略時は現在のブランチの PR を探す）

1. `review-loop/prompt/review-prompt.md` を読み、先頭コメントの `version` を控える。
   このファイルの指示が、以降のレビューのやり方の正本。ここに書かれていない独自ルールを足さない。
2. 対象 PR の本文・コミット一覧・差分を取得する（GitHub MCP の `pull_request_read`。使えなければ
   `git diff origin/<base>...HEAD`）。PR がまだ無ければ PR番号の代わりに `0` を使う。
3. プロンプトの指示どおりにレビューする。差分の周辺コードも実際に読む。
4. プロンプトの「出力形式」どおりに結果を組み立て、末尾に `prompt-version: <version>` を付ける。
5. 結果を PR に **1件のコメント** として投稿する（見出し `## セルフレビュー (prompt <version>)`）。
   PR が無ければ会話内に表示するだけにする。
6. ユーザーには、blocker / should / nit の件数と、blocker の要約だけを短く伝える。

## 壁打ち中のルール

- ユーザーが指摘を採用して直したら、コミットメッセージに `fixes R-<PR>-<n>` を含める。
- ユーザーが却下したら、PR に `R-<PR>-<n>: 却下（<理由>）` と1行コメントするよう提案する
  （理由は ledger/README.md の reason 区分に近い言葉で）。
- 壁打ちの結果、自分の指摘が誤りだと分かったら素直に撤回し、撤回理由を同様に残す。
  ここでの記録が `/review-retro` の判定材料になる。
