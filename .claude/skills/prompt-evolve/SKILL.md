---
name: prompt-evolve
description: review-loop/ledger の蓄積と knowledge/ の文献メモ（または会話で渡された文献）をもとに、レビュープロンプトの改訂案を根拠付きで作り、承認されたら新バージョンとして反映する。集積用セッションで数PRごとに使う。
---

# プロンプト改訂

## 1. 現状を読む

- `review-loop/prompt/review-prompt.md`（現行版）と `review-loop/prompt/CHANGELOG.md`
- `review-loop/ledger/findings.jsonl` 全件、直近の `reports/PR-*.md`
- `review-loop/knowledge/*.md` のうち「取り込み状況: 未」のもの、および会話で渡された文献
  - 会話で文献を渡されたら、まず `knowledge/` にテンプレートどおりのメモとして保存する。

## 2. 集計する

プロンプトのバージョン別・観点ID別に出す:

- 指摘数、`adopted + adopted_modified` の割合、`deferred` の数
- `rejected` の理由内訳（特に false_positive / wrong_premise / preference / duplicate / already_handled）
- 見逃し（missed）の件数と観点
- 重大度ごとの採用率（nit ばかり採用されて blocker が外れている、などの歪み）

サンプルが少ないときは、割合ではなく件数と具体例で語る。

## 3. 改訂案を作る

改訂案は1案につき次の形で出す:

```
#### 案<n>: <一行要約>
- 種類: 追加 / 削除 / 言い換え / 出力形式 / プロジェクト固有
- 根拠: <findings の id 群、または knowledge のファイル>
- 期待する変化: <どの数字がどう動くはずか>
- リスク: <これで増えそうな誤検知・見逃し>
- 差分: <プロンプトの変更前 → 変更後>
```

制約:

- 同じ傾向の根拠が 3 件以上（または 2 PR 以上）ないものは「保留」に回す。文献由来の案は例外として出してよいが、
  種類に「文献由来・仮説」と明記する。
- 1回の改訂で採用するのは最大 3 案程度にする。
- 毎回、削除できるルール（効いていない観点、使われていない指示）がないかも検討する。
- 「観点ID」「severity（C/W/I）」「出力フォーマット」の構造は壊さない。観点を増減する場合は ledger/README.md も合わせて更新する。
- 採用率を上げるためだけに指摘を控えめにする変更は提案しない。見逃しが増えないかを必ず併記する。

## 4. ユーザーと決める

案を提示し、どれを採用するかユーザーに決めてもらう。保留案は理由と、あと何件根拠が出れば採用するかを添える。

## 5. 反映する

- `review-prompt.md` を更新し、先頭コメントと見出しの version を上げる（v0 → v1）。出力形式中の
  `prompt-version:` の例も合わせる。
- `CHANGELOG.md` に版を追記（変更点・根拠・効果確認の方法）。
- 取り込んだ / 見送った knowledge メモの「取り込み状況」を更新。
- コミットして push（`prompt-evolve: v<N>`）。次の PR から新版が使われることをユーザーに伝える。
