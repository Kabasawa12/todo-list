from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ==========================================
# 1. FastAPI アプリの初期化とCORS（通信許可）設定
# ==========================================
# FastAPIの本体を生成します。これがあらゆるAPIの土台になります。
app = FastAPI()

# 【CORS（Cross-Origin Resource Sharing）の設定】
# ブラウザのセキュリティルール上、「ポート5173（React）」から「ポート8000（FastAPI）」への
# 通信はデフォルトではブロックされてしまいます。「このURLからのアクセスは許可してね」と教える設定です。
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], # 許可するフロントエンドの住所
    allow_credentials=True,
    allow_methods=["*"],  # GET, POST, PATCH など、すべてのHTTPメソッドを許可
    allow_headers=["*"],  # すべての通信ヘッダーを許可
)


# ==========================================
# 2. データの型定義（Pydanticモデル）
# ==========================================
# Pythonに「データはこういう形をしていてね」とルールを教えるための設計図です。
# 型が違うデータが来たら、FastAPIが自動でエラーにしてくれるのでバグを防げます。

# Todo1件の完全なデータ構造（ID、タイトル、完了フラグ）
class Todo(BaseModel):
    id: int
    title: str
    completed: bool = False

# Todoを新しく作るときに受け取るデータ構造（タイトルだけでOK。IDとcompletedはこっちで自動で作るため）
class CreateTodo(BaseModel):
    title: str


# ==========================================
# 3. データの保存場所（簡易データベース）
# ==========================================
# 本格的なDB（SQLiteなど）を使う前の段階として、まずはPythonの「リスト（配列）」を
# データベースの代わりにして、メモリ上にデータを一時保存します。
todos_db: list[Todo] = [
    Todo(id=1, title="Pythonの環境を構築する", completed=True),
    Todo(id=2, title="FastAPIでAPIを作る", completed=False)
]

# 新しいTodoを追加するときに、IDが被らないように自動でカウントアップしていくための変数
# （例：次は id=3 からスタートする）
current_id = 3


# ==========================================
# 4. API エンドポイント（URLの道筋と処理）の定義
# ==========================================

# ① TOPページ（生存確認用）
# ブラウザで http://127.0.0.1:8000 にアクセスしたときに動くおまじない
@app.get("/")
def read_root():
    return {"message": "Todo API is running!"}


# ② GETメソッド：Todoの一覧を取得する
# フロントが起動したときやデータを更新したときに、「いまリストにある全データ教えて！」と呼ばれます。
@app.get("/api/todos")
def get_todo():
    return todos_db  # リストの中身をそのままJSON形式にして返します


# ③ POSTメソッド：新しいTodoを追加する
# フロントから送られてきたタイトル（todo_data）を受け取り、新しいTodoを作ってリストの仲間に入れます。
@app.post("/api/todos")
def create_todo(todo_data: CreateTodo):
    global current_id  # 関数の「外」にある current_id の数値を書き換えるためにこの宣言が必要！
    
    # 新しいTodoの辞書データを作成
    new_todo = Todo(
        id=current_id,
        title=todo_data.title,
        completed=False  # 最初は当然「未完了（False）」
    )
    
    # データベース代わりのリストにポコッと追加
    todos_db.append(new_todo)
    
    # 次の人のためにIDを「+1」進めておく
    current_id += 1
    
    # 追加したデータをフロントにそのまま返してあげる（画面にすぐ反映させるため）
    return new_todo


# ④ PATCHメソッド：指定したTodoの完了状態（checkbox）をひっくり返す
# URLの {todo_id} の部分に、クリックされたTodoのID（例: 2）が入ってきます。
@app.patch("/api/todos/{todo_id}")
def toggle_todo(todo_id: int):
    # リストの中から、URLで指定されたIDと一致するTodoを探す
    for item in todos_db:
        if item.id == todo_id:
            # 現在の完了状態（True/False）を逆にする（!反転）
            item.completed = not item.completed
            # 書き換えた最新のアイテムをフロントに返す
            return item
            
    # もし万が一、存在しないIDだったらエラーを返す
    return {"error": "Todo not found"}