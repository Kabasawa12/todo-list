---
name: review-retro
description: マージ済みPRについて、セルフレビューの各指摘が採用・却下・持ち越しのどれになったかを、差分・コミット・レビュースレッド・セッション履歴から判定し、見逃しも洗い出して review-loop/ledger に記録する。PR マージ後に使う。
---

# レビュー振り返り

引数: PR番号（必須）

## 1. 材料を集める

- PR 本文、全コメント、レビュースレッド、コミット一覧と各コミットの差分（GitHub MCP の
  `pull_request_read` / `get_commit`）。
- セルフレビューのコメント（見出し `## セルフレビュー`）。複数回あればすべて。各回の `prompt-version` を控える。
- セッション履歴: コミットや PR 本文にある `Claude-Session:` / `claude.ai/code/session_...` のリンクから
  session_id を取り、`list_events`（claude-code-remote MCP）で `user` / `assistant` の発言を読む。
  ツールが無い・読めない場合は、ユーザーに壁打ち部分の要約を貼ってもらうか、無しで進めてその旨をレポートに書く。

## 2. 指摘ごとに判定する

`review-loop/ledger/README.md` の `outcome` / `reason` 区分を使う。判定の根拠を必ず `evidence` に書く。

- `fixes R-x-y` を含むコミット、または指摘箇所がセルフレビュー後のコミットで指摘どおりに変わった → `adopted`
- 指摘箇所が変わったが、提案と違う直し方 → `adopted_modified`
- 却下コメントやセッション内のやり取りがある → `rejected` と理由
- 痕跡が何もない → `ignored`（推測で adopted / rejected にしない）

判定に自信がないものは `evidence` に「推定」と書く。

## 3. 見逃しを洗い出す

次のものが、どのセルフレビュー指摘にも対応しない場合は `kind: "missed"` として記録する。

- 人間レビュアーや他のレビューbotの指摘で、修正につながったもの
- セルフレビュー後に入った修正コミットのうち、指摘IDを伴わないバグ修正
- CI の失敗で発覚した問題

ID は `M-<PR>-<n>`。該当する観点IDも推定して付ける（どの観点で拾えたはずか）。

## 4. 書き出す

- `review-loop/ledger/findings.jsonl` に1件1行で追記する（既に同じ id の行があれば置き換える）。
- `review-loop/ledger/reports/PR-<n>.md` を作る。内容:
  - 概要（PR の目的、prompt-version、指摘数、採用率、見逃し数）
  - 指摘ごとの判定表（ID / 観点 / 重大度 / 結果 / 理由 / 根拠）
  - 見逃し一覧
  - **プロンプトへの示唆**（この PR だけから言えること。断定せず「仮説」として書く）
- 変更をコミットし、push する（コミットメッセージ: `review-retro: PR #<n>`）。

## 5. ユーザーへの報告

数行で: 採用 / 却下 / 見逃しの件数と、示唆の要点。集積セッションに貼る場合に備えて、
レポートファイルのパスも伝える。
