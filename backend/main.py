from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# FastAPIのインスタンスを作成（必須）
app = FastAPI()

# ★ CORSの設定を追加（Reactからのアクセスを許可する）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],  # すべてのメソッド（GET, POSTなど）を許可
    allow_headers=["*"],  # すべてのヘッダーを許可
)

# Todo1件のデータ構造を定義
class Todo(BaseModel):
    id: int
    title: str
    completed: bool = False

# メモリ上にTodoリストを保存（簡易データベース代わり）
todos_db: list[Todo] = [
    Todo(id=1, title="Pythonの環境を構築する", completed=True),
    Todo(id=2, title="FastAPIでAPIを作る", completed=False)
]

# TOPページ確認用
@app.get("/")
def read_root():
    return {"message": "Todo API is running!"}

# Todo一覧を取得するAPI
@app.get("/api/todos")
def get_todo():
    return todos_db

class CreateTodo(BaseModel):
    title: str

# Todoを追加するAPI
@app.post("/api/todos")
def create_todo(createTodo: CreateTodo):
    new_todo = Todo(
        id = max([t.id for t in todos_db], default=0) + 1,
        title = createTodo.title,
        completed = False
    )
    todos_db.append(new_todo)
    return new_todo

# Todoの完了状態を反転（更新）するAPI
@app.patch("/api/todos/${todo_id}")
def toggle_todo(todo_id: int):
    for item in todos_db:
        if item.id == todo_id:
            item.completed = not item.completed
            return item
    # 万が一見つからなかったときのエラー処理
    return {"error": "Todo not found"}