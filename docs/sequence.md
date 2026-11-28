# シーケンス図

画面の操作のとき、ブラウザ・FastAPI・SQLite の間で何が行われるか。
画面の状態は、画面遷移図（[screen-transition.drawio.svg](screen-transition.drawio.svg)）と対応している。

## 一覧を取得する（GET）

```mermaid
sequenceDiagram
    actor U as ユーザー
    participant B as ブラウザ（React）
    participant A as FastAPI
    participant D as SQLite

    U->>B: 画面を開く
    activate B
    Note over B: 一覧画面取得（読み込み中）
    B->>A: GET /api/todos
    alt サーバーにつながった
        activate A
        A->>D: SELECT * FROM todos ORDER BY created_at
        activate D
        D-->>A: Todo の行
        deactivate D
        A-->>B: 200 OK [{"id": 1, "title": "牛乳を買う", "completed": false, "due_date": "2026-12-24T18:00", "created_at": "2026-11-21T12:00:00"}]
        deactivate A
        Note over B: 一覧画面（0件なら「Todo がありません」）
        B-->>U: 一覧を表示する
    else サーバーにつながらない
        Note over B: 返事が来ない（時間切れ）
        Note over B: エラー画面
        B-->>U: 「通信に失敗しました」と「再取得」ボタンを表示する
    end
    deactivate B
```

## Todo を追加する（POST）
```mermaid
sequenceDiagram
    actor U as ユーザー
    participant B as ブラウザ（React）
    participant A as FastAPI
    participant D as SQLite

    U->>B: 追加画面で「保存」を押す
    activate B
    Note over B: 保存中（通信中）
    B->>A: POST /api/todos {"title":"卵を買う", "due_date":"2026-11-28T22:00"}
    alt サーバーに繋がった
            activate A
        alt 必須項目が全て入力されている
            A->>D: INSERT INTO todos (title, due_date) VALUES ('卵を買う', '2026-11-28T22:00')
            activate D
            alt DBに繋がった
                D-->>A: 追加したTodoの行(id: 2, completed: 0, created_at: '2026-11-21T12:00:00')
                A-->>B: 201 Created {"id": 2, "title": "卵を買う", "completed": false, "due_date": "2026-11-28T22:00", "created_at": "2026-11-21T12:00:00"}
                Note over B: Todoが一覧に追加される
                B-->>U: ポップアップが閉じて、一覧画面に戻る。追加したTodoが画面に増える
            else DBに繋がらない
                A-->>B: 500 Internal Server Error {"detail": "保存に失敗しました"}
                Note over B: エラー文言
                B-->>U: 「保存に失敗しました」と保存ボタンを再押下可能にする
            end
        deactivate D
        else 必須項目に不備がある
            A-->>B: 422 Unprocessable Entity {"detail": "title は1文字以上"}
            Note over B: 422 ERROR 必須項目に不備
            Note over B: エラー文言
            B-->>U: 「タイトルを入力してください」と保存ボタンを再押下可能にする。
        end
        deactivate A
    else サーバーに繋がらない
        Note over B: 返事が来ない（時間切れ）
        Note over B: エラー文言
        B-->>U: 「通信に失敗しました」と保存ボタンを再押下可能にする
    end
    deactivate B
```