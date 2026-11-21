# ER 図

テーブル定義書（[table-definition.md](table-definition.md)）のテーブルを、図で表したもの。

```mermaid
erDiagram
    todos {
        INTEGER id PK
        TEXT title
        INTEGER completed
        TEXT start_date
        TEXT due_date
        TEXT created_at
    }

    categories {
        INTEGER id PK
        TEXT name
        TEXT color
    }

    todo_categories {
        INTEGER todo_id PK, FK
        INTEGER category_id PK, FK
    }

todos ||--o{ todo_categories : "付ける"
categories ||--o{ todo_categories : "付けられる"
```
## 補足
- 第一段階で作るのは todos だけ。
- categories と todo_categories は第二段階（TODOLIST-32）で作る
- categories.color は第三段階（TODOLIST-63）で足す
- todos と categories は、中間テーブル todo_categories を挟んだ多対多（1つの Todo に複数のカテゴリー、1つのカテゴリーに複数の Todo）

学習メモ: [docs\notes\er-diagram.md](docs\notes\er-diagram.md)