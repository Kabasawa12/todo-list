# クラス設計

バックエンド（FastAPI）で使うデータの形（Pydantic のモデル）と、DB を操作する関数のまとまり。
テーブル定義書（[table-definition.md](table-definition.md)）の「DB の列と API の項目の対応」をもとにしている。

## クラス図

（次回、Mermaid の classDiagram で書く）

## モデル

| モデル | 項目 | 型 | 必須 | メモ |
|---|---|---|---|---|
| **Todo**（API が返す形） | id | int | ○ | |
| | title | str | ○ | |
| | completed | bool | ○ | DB の 0 / 1 を true / false にして返す |
| | due_date | str または None | ○ | 期限なしは null |
| | created_at | str | ○ | |
| **CreateTodo**（追加で受け取る形） | title | str | ○ | 1〜200文字 |
| | due_date | str または None | 任意 | `YYYY-MM-DDTHH:MM` |
| **UpdateTodo**（更新で受け取る形） | title | str または None | 任意 | 送るなら1〜200文字 |
| | completed | bool または None | 任意 | |
| | due_date | str または None | 任意 | `YYYY-MM-DDTHH:MM` |

- CreateTodo に id と created_at がないのは、DB が自動で入れるため
- UpdateTodo は、どれか1つ以上を送る。全部未記入なら 422 を返す（TODOLIST-23 で実装）。送られなかった項目は、今の値のまま残す
- start_date は第一段階では API に出さないので、モデルには入れない（第三段階で、Todo と UpdateTodo に足す）

## 操作ごとに使うモデル

| 操作 | API | 受け取るもの | 返すもの |
|---|---|---|---|
| 一覧 | `GET /api/todos` | なし | Todo のリスト |
| 追加 | `POST /api/todos` | CreateTodo | 作った Todo |
| ステータス変更 | `PUT /api/todos/{id}` | UpdateTodo（completed） | 変えたあとの Todo |
| 名前編集 | `PUT /api/todos/{id}` | UpdateTodo（title） | 変えたあとの Todo |
| 期限 | `PUT /api/todos/{id}` | UpdateTodo（due_date） | 変えたあとの Todo |
| 削除 | `DELETE /api/todos/{id}` | なし（id は URL に入っている） | なし |

- 削除と一覧は、受け取るモデルがない。削除で必要なのは id だけで、URL に入っているため
- 追加・更新は、変えた Todo 1件だけを返す。画面は、手元の一覧にその1件を足す（書き換える）。一覧を全部取り直すのは GET の役割
- 削除は、中身のない返事（204）を返す。DB からは消えている。画面は、成功したら手元の一覧からその Todo を取り除く。なければ 404

## DB 操作の関数

| 関数 | 受け取るもの（引数） | 返すもの（戻り値） | やること |
|---|---|---|---|
| get_connection() | なし | DB との接続 | todo.db につなぐ（ほかの関数が使う） |
| get_todos() | なし | Todo のリスト | 全部の Todo を、作った順に取り出す |
| get_todo(id) | id | Todo（見つからなければ None） | id で Todo を1件取り出す |
| create_todo(data: CreateTodo) | CreateTodo | 追加したTodo | 新しいTodoを追加する |
| update_todo(id, data: UpdateTodo) | id/UpdateTodo | 変更したTodo（見つからなければ None） | Todoの情報を更新する |
| delete_todo(id) | id | bool（消せたら True、見つからなければ False） | Todoを削除する |

## クラス図
```mermaid
classDiagram
    class Todo {
        +int id
        +str title
        +bool completed
        +Optional~str~ due_date
        +str created_at
    }
    class CreateTodo {
        +str title
        +Optional~str~ due_date
    }
    class TodoDB {
        <<DB 操作の関数>>
        +get_connection() Connection
        +get_todos() list~Todo~
        +get_todo(id: int) Optional~Todo~
        +create_todo(data: CreateTodo) Todo
        +update_todo(id, data: UpdateTodo) Optional~Todo~
        +delete_todo(id) bool
    }
    class UpdateTodo {
        +Optional~str~ title
        +Optional~bool~ completed
        +Optional~str~ due_date
    }
    TodoDB ..> Todo : 返す
    TodoDB ..> CreateTodo : 受け取る
    TodoDB ..> UpdateTodo : 受け取る
```