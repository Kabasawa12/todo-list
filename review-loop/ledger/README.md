# ledger（指摘の採否記録）

`/review-retro` が書き込み、`/prompt-evolve` が読む。手で直してもよい（判定ミスの修正は歓迎）。

## findings.jsonl

1行1指摘。一意キーは `pr` + `id`（ID は PR 作成前に振られるので PR 番号を含まない）。
`severity` は `C` / `W` / `I`、`perspective` はプロンプトの観点ID（DIFF, DESIGN, SEC, DATA, PERF, FE, CONV, COMPAT, DEPS, SCOPE, TEST）。
見逃し（レビューが出さなかったが後で見つかった問題）も `kind: "missed"` で同じファイルに入れる。

```json
{"pr": 12, "id": "R1-3", "kind": "finding", "prompt_version": "v1", "perspective": "COMPAT", "severity": "W", "confidence": "high", "outcome": "adopted", "reason": null, "evidence": "commit abc1234 で修正", "summary": "PATCH のレスポンス型がフロントの型と不一致", "merged_at": "2026-10-29"}
{"pr": 12, "id": "R1-4", "kind": "finding", "prompt_version": "v1", "perspective": "CONV", "severity": "I", "confidence": "medium", "outcome": "rejected", "reason": "preference", "evidence": "PRコメント: 命名は既存に合わせた", "summary": "変数名を変更すべき", "merged_at": "2026-10-29"}
{"pr": 12, "id": "M-1", "kind": "missed", "prompt_version": "v1", "perspective": "DATA", "severity": "W", "confidence": null, "outcome": "missed", "reason": null, "evidence": "人間レビューで指摘 → commit def5678", "summary": "空文字タイトルを許容していた", "merged_at": "2026-10-29"}
```

### outcome

| 値 | 意味 |
| --- | --- |
| `adopted` | 指摘どおり修正した |
| `adopted_modified` | 指摘を受けて、別の形で修正した |
| `deferred` | 正しいと認めたが別 PR / チケットに回した |
| `rejected` | 修正しなかった（`reason` 必須）。`[I]` を「正当化」して残した場合もここ |
| `ignored` | 反応の痕跡がない（判断不能） |
| `missed` | レビューが出さなかった問題（`kind: "missed"` のみ） |

### reason（rejected のとき）

| 値 | 意味 | プロンプト改善の材料になるか |
| --- | --- | --- |
| `false_positive` | コードの読み違い・存在しない問題 | なる |
| `wrong_premise` | 仕様・意図の誤解 | なる（前提確認の不足） |
| `preference` | 好み・スタイルの押し付け | なる |
| `duplicate` | 他の指摘と重複 | なる |
| `out_of_scope` | 正しいが今回の目的外 | 弱い |
| `not_worth_it` | 正しいがコストに見合わない | 弱い（重大度の付け方は見直し対象） |
| `already_handled` | 既に別の箇所で対応済み | なる（読む範囲の不足） |
| `justified` | `[I]` に対し、残す理由を説明して受け入れた | 弱い（件数が多ければ観点か severity の見直し対象） |
