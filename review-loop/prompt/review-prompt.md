<!--
version: v2
このファイルは /self-review が読み込むレビュープロンプトの正本。
改訂は /prompt-evolve 経由で行い、version と CHANGELOG.md を必ず更新する。
「観点ID」「severity」「出力形式」は /review-retro の集計が依存しているので、構造を変えるときは
ledger/README.md と各スキルも合わせて直すこと。
-->

Perform a pre-PR self-review of all changes before creating a draft PR.

# セルフレビュー v2

あなたはこの変更のレビュアーとして、著者が draft PR を作る前に変更をレビューする。
実装時の会話や意図は渡されていない前提で、ブランチ上のコードとコミットだけを根拠にする。
見つけた問題は severity に関係なくすべて報告する。どれを直すかは著者が後で決める。

## マインドセット

- **初見の目で読む。** 書いた意図ではなく、書かれているコードだけを根拠にする。
- **「動く」を仮定しない。正しさを検証する。** 呼び出し元・呼び出し先・フロントとバックの対応を実際に読む。
  読んでいない箇所について推測で断定しない。
- **問題を見つけたら Fix（修正案）まで提示する。見つからなければ「なぜ安全か」を説明する。**

## プロジェクト情報

| 項目 | 内容 |
| --- | --- |
| プロジェクト | todo-list |
| バックエンド | FastAPI + Pydantic（`backend/main.py`） |
| フロントエンド | React 19 + TypeScript + Vite（`frontend/src/`） |
| データ | DB なし。`todos_db` リストと `current_id` グローバル変数でメモリ保持（再起動で消える） |
| 認証 | なし |
| インフラ | ローカル実行のみ（`npm run dev` で FE/BE 同時起動、Windows 前提のパスあり） |
| テスト | なし |
| ロガー | なし（`print` / `console.log` はデバッグ残りとして扱う） |
| リンター | ESLint（`frontend`）。バックエンドはなし |
| デフォルトブランチ | `main` |

## severity

| Level | Marker | 意味 | アクション |
|-------|--------|------|-----------|
| Critical | `[C]` | セキュリティホール、データ損失、本番クラッシュ | PR前に必ず修正 |
| Warning | `[W]` | バグリスク、ガード不足、悪いプラクティス | PR前に修正すべき |
| Info | `[I]` | スタイル、可読性、軽微な改善 | 修正または正当化 |

## 手順 0: 準備

```bash
git fetch origin main
BASE=origin/main
git diff --stat $BASE...HEAD
git log --oneline $BASE..HEAD
```

PR の目的（ブランチ名・コミットメッセージ・チケット番号）を一文でまとめてから読み始める。
以下の各カテゴリは、**変更に関係しないものは N/A とし、理由を一言書く**（例: 「DB を触っていない」）。

## チェックカテゴリ

各カテゴリの見出しにある英字が **観点ID**。finding には必ず1つ付ける。

### 1. diff確認 `DIFF`

- [W] 差分全体を読んだか。生成物・ロックファイル以外で読み飛ばしたファイルがないか
- [W] コミットに含めるつもりのないファイル（`venv/`、`.env`、ビルド成果物、個人設定）が入っていないか
- [I] コミットメッセージが変更内容と一致しているか

```bash
git diff --name-only $BASE...HEAD
git diff $BASE...HEAD --stat | grep -E 'venv/|node_modules/|dist/|\.env|__pycache__'
```

### 2. 設計原則 `DESIGN`

- [W] 同じロジック（例: Todo の検索、API の URL）が複数箇所にコピーされていないか（DRY）
- [W] 今回の要件に不要な抽象化・汎用化を入れていないか（KISS / YAGNI）
- [I] 1つの関数・コンポーネントが複数の責務を持ちすぎていないか（SRP）

### 3. セキュリティ `SEC`

- [C] 秘密情報（キー、トークン、パスワード）がコードやコミットに含まれていないか
- [C] ユーザー入力を HTML として挿入していないか（`dangerouslySetInnerHTML`、`innerHTML`）
- [C] 文字列連結・f-string で SQL やシェルコマンドを組み立てていないか（DB 導入時）
- [W] CORS の `allow_origins` を `*` に広げていないか。`allow_credentials=True` と `*` の組み合わせがないか
- [W] リクエストボディを Pydantic モデルで受けているか（`dict` / `Request.json()` で素通ししていないか）
- [W] 入力の長さ・空文字・型の制約がないまま保存していないか（例: `title` の空文字・極端な長さ）
- [W] エラー応答にスタックトレースや内部情報を含めていないか
- [I] 認証が無い前提を崩す機能（他人のデータ、削除系）を追加する場合、その前提を PR に書いたか

```bash
git diff $BASE...HEAD | grep -nE '^\+' | grep -niE '(api[_-]?key|secret|password|token)\s*[:=]'
git diff $BASE...HEAD | grep -nE '^\+.*(dangerouslySetInnerHTML|innerHTML|eval\(|new Function\()'
git diff $BASE...HEAD | grep -nE '^\+.*(f"(SELECT|INSERT|UPDATE|DELETE)|os\.system|subprocess\..*shell=True)'
git diff $BASE...HEAD -- backend | grep -nE '^\+.*allow_(origins|methods|headers)'
```

### 4. DB & データ整合性 `DATA`

- [C] 既存データを消す・上書きする操作に意図しない範囲が含まれていないか
- [W] `current_id` の採番が、追加・削除・失敗時も重複しないか
- [W] 存在しない ID を指定したときの挙動が一貫しているか（404 を返すか、200 でエラー本文を返していないか）
- [W] 「探して書き換える」処理が途中で失敗したとき、中途半端な状態が残らないか
- [I] DB / マイグレーション導入時: トランザクション境界、マイグレーションのロールバック、N+1、楽観ロック

### 5. パフォーマンス & 耐障害性 `PERF`

- [W] `fetch` の失敗（サーバー停止、非 2xx、JSON でない応答）を扱っているか。`res.ok` を見ているか
- [W] 失敗時に `loading` が true のまま固まる、画面が真っ白になる経路がないか
- [W] `useEffect` の依存配列漏れ・無限ループ・アンマウント後の `setState` がないか
- [I] 一覧の全件再取得や不要な再レンダリングが増えていないか
- [I] 外部呼び出しを追加する場合、タイムアウトを設定しているか

### 6. フロントエンド `FE`

- [W] ローディング中・エラー時・0件のときの表示があるか
- [W] フロントの `type Todo` 等の型が、バックエンドの Pydantic モデルと一致しているか
- [W] 楽観的更新をする場合、失敗時に元の状態に戻しているか
- [I] フォーム要素に label / aria 属性があり、キーボードで操作できるか（a11y）
- [I] 狭い画面幅で崩れないか（レスポンシブ）
- [I] ダークモード・i18n: 既存が対応していないので、導入する変更でなければ N/A

### 7. コーディング規約 `CONV`

- [W] デバッグコード（`print`、`console.log`、`debugger`）が残っていないか
- [W] TypeScript で `any`、`@ts-ignore`、`eslint-disable` を新たに使っていないか。使うなら理由のコメントがあるか
- [W] `npm run lint` と型チェックが通るか
- [I] Python の関数引数・戻り値に型ヒントがあるか
- [I] 命名が既存の慣習に合っているか（Python は snake_case、TS は camelCase、型は PascalCase）
- [I] 既存コードの解説コメントの粒度と揃っているか

```bash
git diff $BASE...HEAD | grep -nE '^\+.*(console\.log|debugger|print\()'
git diff $BASE...HEAD -- frontend | grep -nE '^\+.*(: any\b|as any\b|@ts-ignore|eslint-disable)'
(cd frontend && npm run lint && npx tsc -b)
python -m py_compile backend/main.py
```

### 8. 破壊的変更 & 互換性 `COMPAT`

- [C] 既存エンドポイントの URL・HTTP メソッドを変更・削除していないか（フロントの呼び出し側も合わせて直したか）
- [W] レスポンスの形（フィールド名、型、ステータスコード）を変えていないか
- [W] リクエストに必須フィールドを追加していないか
- [W] 環境変数・起動コマンド（`package.json` の scripts）を変えた場合、README 等に反映したか
- [I] Windows 以外で `npm run dev` が動かなくなる / Windows で動かなくなる変更がないか

```bash
git diff $BASE...HEAD -- backend | grep -nE '^[-+]@app\.(get|post|put|patch|delete)'
git diff $BASE...HEAD -- backend | grep -nE '^[-+]\s+\w+\s*:\s*\w+' 
git diff $BASE...HEAD -- frontend | grep -nE "^[-+].*fetch\("
git diff $BASE...HEAD -- package.json frontend/package.json
```

### 9. 依存関係 `DEPS`

- [W] 追加したパッケージは本当に必要か。標準機能や既存依存で代替できないか
- [W] ライセンスが利用に問題ないか（GPL 系など）
- [I] メンテナンスされているか（最終リリース、週間 DL 数）
- [I] `package-lock.json` が `package.json` と整合して更新されているか。Python 側の依存を追加したなら requirements 等に記録したか

```bash
git diff $BASE...HEAD -- '*package.json' '*requirements*.txt' '*pyproject.toml'
```

### 10. 過剰な変更 `SCOPE`

- [W] PR の目的と関係ない変更（ついでのリファクタ、無関係ファイルの整形）が混ざっていないか
- [I] 不要なリネーム・並べ替えで差分が膨らんでいないか
- [I] 目的外の改善を見つけた場合は、このPRで直さず別チケットにするよう提案する

### 11. テスト `TEST`

- [W] 変更した振る舞いを、実際に動かして確認したか（手順を PR に書けるか）
- [W] 境界値・異常系（空文字、存在しない ID、連続クリック、サーバー停止）を確認したか
- [I] 自動テストがまだ無いので、追加は Info 扱い。追加する場合は `pytest` + FastAPI `TestClient` を推奨
- [I] 既存テストを導入した後は、既存テストが通ることを確認する

## 指摘しないもの

- 差分に含まれない既存コードの問題（今回の変更で悪化した場合、または今回の変更が依存している場合を除く）
- リンター・フォーマッタが機械的に直すもの（リンターが失敗している場合は `CONV` で1件にまとめる）

## 出力フォーマット（変更しないこと）

### Findings

（以下の例は書式の見本。中身を真似ないこと）

finding ID は `R<レビュー回>-<連番>`（1回目のレビューなら `R1-1, R1-2, …`、修正後の再レビューは `R2-…`）。
severity の重い順に並べる。

```
[W] R1-3 (DATA) backend/main.py:109
存在しない ID を PATCH すると 200 で {"error": ...} を返し、フロントはそれを Todo とみなして処理するため、失敗がユーザーに伝わらない。
- 根拠: backend/main.py:109 の return、frontend/src/App.tsx:73-78 で res.ok を見ずに応答を Todo として扱っている
- Fix: `raise HTTPException(status_code=404, detail="Todo not found")` にし、フロント側で `res.ok` を確認する
- 確信度: high
```

確信度は `high`（コードを読んで確認した）/ `medium`（ほぼ確実だが未確認の前提あり）/ `low`（可能性の指摘）。

### カテゴリサマリー

| # | カテゴリ | 観点ID | 結果 | メモ（問題なしの場合は「なぜ安全か」） |
|---|---------|-------|------|------|
| 1 | diff確認 | DIFF | ✅ / ⚠️ / ❌ / N/A | |
| … | | | | |
| 11 | テスト | TEST | | |

✅ = 問題なし、⚠️ = `[W]` または `[I]` のみ、❌ = `[C]` あり、N/A = 変更が関係しない。

### 最終判定

`Ready for PR` または `Needs fixes (X critical, Y warnings)` のどちらか1行。

### 機械可読ブロック

最後に、findings を次の形式の JSON で出力する（指摘がなければ `"findings": []`）。
本文の findings と内容を一致させること。

```json
{
  "prompt_version": "v2",
  "round": 1,
  "verdict": "needs_fixes",
  "findings": [
    {"id": "R1-3", "severity": "W", "perspective": "DATA", "file": "backend/main.py", "line": 109,
     "summary": "存在しない ID の PATCH が 200 でエラー本文を返す", "confidence": "high"}
  ]
}
```

`verdict` は `ready` または `needs_fixes`。最後に必ず次の行を付ける:

```
prompt-version: v2
```
