# テーブル定義書

SQLite（`backend/todo.db`）に作るテーブルの仕様。TODOLIST-20 でテーブルを作るときに、この定義を使う。

## todos テーブル

Todo を1件1行で保存する。

| 列名 | 型 | NULL | デフォルト | 制約 | 説明 |
|---|---|---|---|---|---|
| id | INTEGER | 不可 | 自動採番 | 主キー | Todo を見分ける番号 |
| title | TEXT | 不可 | なし | 1〜200文字 | Todo の名前 |
| completed | INTEGER | 不可 | 0 | 0 か 1 のみ | 完了したか（0 = 未完了、1 = 完了） |
| start_date | TEXT | 可 | NULL | `YYYY-MM-DDTHH:MM` 形式（分まで）、due_date 以前 | 開始日時。**第一段階では使わない（常に NULL）**。第三段階で「明日から明後日までにやる」のような Todo に使う予定 |
| due_date | TEXT | 可 | NULL | `YYYY-MM-DDTHH:MM` 形式（分まで） | 期限。例: `2026-12-24T18:00`。タイムゾーンなし（日本時間として扱う）。期限なしは NULL |
| created_at | TEXT | 不可 | `strftime('%Y-%m-%dT%H:%M:%S', 'now', 'localtime')` | API からは変更しない | 作成日時を自動で入れる。例: `2026-11-21T12:00:00` |

## DB の列と API の項目の対応

| DB の列 | DB での値の例 | API（JSON）の項目 | API での値の例 | 変換 |
|---|---|---|---|---|
| id | `1` | id | `1` | なし |
| title | `タイトル` | title | `"タイトル"` | なし |
| completed | `0` / `1` | completed | `false` / `true` | あり |
| start_date | `NULL` | （第一段階では出さない） | ー | ー |
| due_date | `2026-11-21T18:00` / `NULL` | due_date | `"2026-11-21T18:00"` / `null` | なし |
| created_at | `2026-11-21T12:00:00` | created_at | `"2026-11-21T12:00:00"` | なし |

- completed の変換: DB の 0 / 1 を、API では false / true にする。画面から保存するときは逆（true → 1）。変換は FastAPI（Pydantic）の `completed: bool` が自動で行う
- due_date が期限なしのときは、DB では NULL、API の JSON では null になる

## 想定 SQL

### 追加（POST /api/todos）
```sql
INSERT INTO todos (title, due_date) VALUES ('牛乳を買う', '2026-11-22T18:00');
```

### 一覧（GET /api/todos）
```sql
SELECT * FROM todos ORDER BY created_at;
```

### 更新（PUT /api/todos/{id}）
```sql
-- タイトルと期限を変える
UPDATE todos SET title = '牛乳と卵を買う', due_date = '2026-11-23T18:00' WHERE id = 1;
-- 完了にする
UPDATE todos SET completed = 1 WHERE id = 1;
```

### 削除（DELETE /api/todos/{id}）
```sql
DELETE FROM todos WHERE id = 1;
```

## 補足
- SQLite には真偽値型と日時型がない。真偽値は INTEGER（0 / 1）、日時は TEXT（決まった形式の文字列）で保存する
- SQL では、文字は `' '`（シングルクォート）で囲み、数字（id、completed）は囲まない
- 実際のコードでは、値を SQL に直接書かず、`?`（プレースホルダー）を使って渡す（TODOLIST-20 で扱う）

## 将来の拡張（第二段階）

あとから機能を足しても、今のテーブルと API を壊さないように、足し方を決めておく。

| 機能 | テーブルへの変更 | チケット |
|---|---|---|
| カテゴリー機能 | categories テーブルと、todos と categories をつなぐ todo_categories テーブル（中間テーブル）を新しく作る。1つの Todo に複数のカテゴリーを付けられる。todos テーブルは変えない | TODOLIST-32、41 |
| 検索・絞り込み | 列は増やさない。title・completed と、todo_categories の category_id の条件で SELECT する | TODOLIST-42、43 |
| 開始日 | start_date は最初から列を作っておく（第一段階では常に NULL）。使い始めるときに API に項目を足す | 第三段階（チケット未作成） |
| カテゴリーの色 | categories に color 列を ALTER TABLE で足す（デフォルト `#FFFFFF` なので、前からあるカテゴリーは白になる） | TODOLIST-63（第三段階） |

### categories テーブル（案）

| 列名 | 型 | NULL | デフォルト | 制約 | 説明 |
|---|---|---|---|---|---|
| id | INTEGER | 不可 | 自動採番 | 主キー | カテゴリーを見分ける番号 |
| name | TEXT | 不可 | なし | 1〜20文字、重複不可 | カテゴリーの名前 |
| color | TEXT | 不可 | `#FFFFFF` | `#` ＋ 16進数6桁（例: `#FF0000`）。形式のチェックは API で行う | カテゴリーの色。**第三段階（TODOLIST-63）で `ALTER TABLE categories ADD COLUMN` で足す** |

### todo_categories テーブル（中間テーブル・案）

| 列名 | 型 | NULL | デフォルト | 制約 | 説明 |
|---|---|---|---|---|---|
| todo_id | INTEGER | 不可 | なし | 外部キー（todos.id） | カテゴリーを付ける Todo |
| category_id | INTEGER | 不可 | なし | 外部キー（categories.id） | 付けるカテゴリー |

- 主キーは (todo_id, category_id) の組み合わせ。同じ Todo に同じカテゴリーを2回付けられない
- 1つの紐づけを1行で表す。複数のカテゴリーを付けるときは、行を増やす（DB の1つのセルにはリストを入れない）
- 付けるときは INSERT、外すときは DELETE

```sql
-- Todo 1 にカテゴリー 20 を付ける
INSERT INTO todo_categories (todo_id, category_id) VALUES (1, 20);
-- Todo 1 からカテゴリー 20 を外す
DELETE FROM todo_categories WHERE todo_id = 1 AND category_id = 20;
```

### 足すときの方針
- 新しいテーブルを作るだけで、todos テーブルの列は変えない。今あるデータはそのまま使える
- 前からある Todo は、todo_categories に行がない＝「カテゴリーなし」として扱う
- API の JSON には項目を足すだけにする。今の項目の名前や意味は変えない（今の画面がそのまま動く）
- start_date を使い始めるときは、「start_date ≦ due_date」のチェックを API に入れる
- SQLite で外部キーのチェックを効かせるには、接続するたびに `PRAGMA foreign_keys = ON;` を実行する
- todo_categories の外部キーには `ON DELETE CASCADE` を付ける。Todo やカテゴリーを削除したとき、紐づけの行も一緒に消える

---

学習メモ: [notes/table-definition.md](notes/table-definition.md)