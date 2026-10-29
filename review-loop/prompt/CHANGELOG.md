# レビュープロンプト変更履歴

各版について「何を変えたか」「根拠（PR / ledger の集計 / 文献）」「次に何で効果を確かめるか」を書く。

## v0 (初版)

- 仮置きの初版。観点ID C1〜C6 と出力形式を定義。
- 根拠: なし（ベースライン）
- 効果確認: 最初の 3〜5 PR で採用率・却下理由・見逃しの分布を取る。

## v1

- ユーザー提供のセルフレビュー用コマンド設計テンプレート（`knowledge/2026-10-self-review-command-template.md`）を
  このプロジェクトの実態に合わせて具体化し、全面的に置き換えた。
  - severity を `blocker/should/nit` → `[C]/[W]/[I]` に変更
  - 観点IDを 6 個 → 11 カテゴリ（DIFF, DESIGN, SEC, DATA, PERF, FE, CONV, COMPAT, DEPS, SCOPE, TEST）に変更
  - マインドセット、機械的検出用の grep / lint コマンド、カテゴリサマリー、最終判定を追加
  - レビューのタイミングを「PR 作成後」→「draft PR 作成前（push 前）」に変更。finding ID を `R<回>-<n>` に変更
  - DB・認証・テスト・ロガーが無いプロジェクトなので、該当項目は N/A 扱いか Info に落とした
- 根拠: 文献由来（テンプレート）。ledger の実績なし
- 効果確認: 最初の 3〜5 PR で次を見る
  - N/A が続くカテゴリ（DEPS, FE のダークモード/i18n など）は v2 で削るか
  - grep 由来の finding の誤検知率
  - `[I]` が `justified` で却下される割合（多ければ Info の項目を減らす）
