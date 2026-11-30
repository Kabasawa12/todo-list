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
    Note over B: 一覧画面取得<br>（読み込み中）
    B->>A: GET /api/todos
    alt サーバーにつながった
        activate A
        A->>D: SELECT * FROM todos <br>ORDER BY created_at
        activate D
        D-->>A: Todo の行
        deactivate D
        A-->>B: 200 OK [{"id": 1, "title": "牛乳を買う", <br>"completed": false, "due_date": "2026-12-24T18:00",<br> "created_at": "2026-11-21T12:00:00"}]
        deactivate A
        Note over B: 一覧画面<br>（0件なら「Todo がありません」）
        B-->>U: 一覧を表示する
    else サーバーにつながらない
        Note over B: 返事が来ない<br>（時間切れ）
        Note over B: エラー画面
        B-->>U: 「通信に失敗しました」<br>と「再取得」ボタンを表示する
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
    Note over B: 保存中<br>（通信中）
    B->>A: POST /api/todos<br> {"title":"卵を買う", "due_date":"2026-11-28T22:00"}
    alt サーバーに繋がった
            activate A
        alt 必須項目が全て入力されている
            A->>D: INSERT INTO todos (title, due_date)<br> VALUES ('卵を買う', '2026-11-28T22:00')
            activate D
            alt DBに繋がった
                D-->>A: 追加したTodoの行(id: 2, completed: 0, <br>created_at: '2026-11-21T12:00:00')
                A-->>B: 201 Created {"id": 2, "title": "卵を買う", <br>"completed": false, "due_date": "2026-11-28T22:00", <br>"created_at": "2026-11-21T12:00:00"}
                Note over B: Todoが一覧に追加される
                B-->>U: ポップアップが閉じて、一覧画面に戻る<br>追加したTodoが画面に増える
            else DBに繋がらない
                A-->>B: 500 Internal Server Error <br>{"detail": "保存に失敗しました"}
                Note over B: エラー文言
                B-->>U: 「保存に失敗しました」と<br>保存ボタンを再押下可能にする
            end
            deactivate D
        else 必須項目に不備がある
            A-->>B: 422 Unprocessable Entity <br>{"detail": "title は1文字以上"}
            Note over B: 422 ERROR <br>必須項目に不備
            Note over B: エラー文言
            B-->>U: 「タイトルを入力してください」と<br>保存ボタンを再押下可能にする。
        end
        deactivate A
    else サーバーに繋がらない
        Note over B: 返事が来ない<br>（時間切れ）
        Note over B: エラー文言
        B-->>U: 「通信に失敗しました」<br>と保存ボタンを再押下可能にする
    end
    deactivate B
```

## Todo を更新する（PATCH）
```mermaid
sequenceDiagram
    actor U as ユーザー
    participant B as ブラウザ（React）
    participant A as FastAPI
    participant D as SQLite

    U->>B: 編集画面で「更新」を押す
    activate B
    Note over B: 更新中<br>（通信中）
    B->>A: PATCH /api/todos/1 <br> {"title":"豆乳を買う", "due_date":"2026-11-30T23:00"}

    alt サーバーに繋がった
        activate A
        alt 変更項目が存在する
            A->>D: UPDATE todos<br>SET title='豆乳を買う', due_date='2026-11-30T23:00' WHERE id = 1
            activate D
            alt DBに繋がった
                D-->>A: 変わった件数（1件または0件）
                alt IDが存在する
                    A->>D: SELECT * FROM todos WHERE id =1
                    D-->>A: Todo の行
                    A-->>B: 200 OK {"id": 1, "title": "豆乳を買う", <br>"completed": false, "due_date": "2026-11-30T23:00", <br>"created_at": "2026-11-21T12:00:00"}
                    Note over B: Todoが更新される
                    B-->>U: ポップアップが閉じて、一覧画面に戻る<br>Todoが更新される
                else IDが存在しない
                    A-->>B: 404 Not Found <br>{"detail": "IDがありません"}
                    Note over B: 404 ERROR <br>IDが存在しない
                    Note over B: エラー文言
                    B -->>U:「このTodoはすでに削除されています」と<br>更新画面を閉じる<br>一覧を再取得する（GET）
                end
            else DBに繋がらない
                A-->>B: 500 Internal Server Error <br>{"detail": "更新に失敗しました"}
                Note over B: エラー文言
                B-->>U: 「更新に失敗しました」と<br>更新ボタンを再押下可能にする
            end
            deactivate D
        else 変更内容が存在しない
            A-->>B: 422 Unprocessable Entity <br>{"detail": "変更内容がありません"}
            Note over B: 422 ERROR <br>変更内容に不備
            Note over B: エラー文言
            B-->>U: 「変更内容を入力してください」と<br>更新ボタンを再押下可能にする。
        end
        deactivate A
    else サーバーに繋がらない
        Note over B: 返事が来ない<br>（時間切れ）
        Note over B: エラー文言
        B-->>U: 「通信に失敗しました」<br>と更新ボタンを再押下可能にする
    end
    deactivate B
```