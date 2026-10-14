import { useEffect, useState } from 'react'
import './App.css'

// ==========================================
// 1. TypeScriptの型定義
// ==========================================
// 「Todoというデータはこういう形をしていますよ」とReact（TypeScript）に教えます。
// これにより、存在しないプロパティをうっかり呼び出そうとしたときにエディタが怒ってくれます。
type Todo = {
  id: number
  title: string
  completed: boolean
}

function App() {
  // ==========================================
  // 2. 状態管理（State）の定義
  // ==========================================
  // todos: 画面に表示するTodoのリスト（最初は空っぽの配列）
  const [todos, setTodos] = useState<Todo[]>([])
  
  // loading: サーバーからデータを読み込み中かどうか（最初は true）
  const [loading, setLoading] = useState<boolean>(true)
  
  // newTitle: 入力フォームにユーザーが今打ち込んでいる文字を一時保存する場所
  const [newTitle, setNewTitle] = useState<string>('')

  // ==========================================
  // 3. 画面が表示された瞬間にデータを取ってくる (useEffect)
  // ==========================================
  // 第二引数の `[]`（空の配列）により、「このアプリの画面が最初に1回開いたときだけ実行する」という意味になります。
  useEffect(() => {
    // Pythonサーバーの /api/todos に「データください！」とGETリクエストを送る
    fetch('http://127.0.0.1:8000/api/todos')
      .then((res) => res.json()) // 返ってきたデータをJSON形式に変換する
      .then((data: Todo[]) => {
        setTodos(data)      // 取得したデータを todos ステートに保存して画面に反映！
        setLoading(false)   // 「読み込み終わったよ」にフラグを変更
      })
  }, []) // 最初の1回だけ走る

  // ==========================================
  // 4. 「追加」ボタンが押されたときの処理
  // ==========================================
  const handleAddTodo = () => {
    // 空白文字だけだったら何もしないでストップ（ガード句）
    if (!newTitle.trim()) return

    // バックエンドの /api/todos に「これ新しく追加して！」とPOSTリクエストを送る
    fetch('http://127.0.0.1:8000/api/todos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json', // 「JSON形式のデータを送ります」とサーバーに伝えるお作法
      },
      body: JSON.stringify({ title: newTitle }), // 入力された文字をJSON文字列に変換して荷物にする
    })
      .then((res) => res.json()) // サーバーで作成されて返ってきた新しいTodoを受け取る
      .then((newTodo: Todo) => {
        // 今ある todos のリストの末尾に、新しく加わった Todo をポコッと追加して更新する
        setTodos([...todos, newTodo])
        
        // 次に入力しやすいように、入力フォームを空っぽにリセットする
        setNewTitle('')
      })
  }

  // ==========================================
  // 5. チェックボックスが押された（完了状態を変えたい）ときの処理
  // ==========================================
  const handleCompletedTodo = (id: number) => {
    // どのIDのTodoを反転させたいかをURLに含めて、PATCHリクエストを送る
    // ※ メソッド名は大文字の 'PATCH' にするのが超重要！
    fetch(`http://127.0.0.1:8000/api/todos/${id}`, { method: 'PATCH' })
      .then((res) => res.json()) // サーバーで書き換わったあとのTodoデータを受け取る
      .then((updatedTodo: Todo) => {
        // todos リストの中から、IDが一致するものだけを「新しいデータ（updatedTodo）」に差し替える
        // mapメソッドは、全要素をチェックして、一致するものだけ書き換えて新しいリストを作ってくれます
        setTodos(
          todos.map((todo) => (todo.id === updatedTodo.id ? updatedTodo : todo))
        )
      })
  }

  // ==========================================
  // 6. 画面の見た目（HTML / JSX）の構築
  // ==========================================
  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Todo アプリ</h1>

      {/* 新規作成用の入力フォーム */}
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="新しいTodoを入力..."
          value={newTitle}
          // ユーザーが文字を打つたびに、newTitle ステートの値をリアルタイムで書き換える
          onChange={(e) => setNewTitle(e.target.value)}
          style={{ padding: '8px', marginRight: '8px', width: '250px' }}
        />
        {/* 追加ボタンが押されたら handleAddTodo 関数を発動 */}
        <button style={{ padding: '8px 16px' }} onClick={handleAddTodo}>
          追加
        </button>
      </div>

      {/* 読み込み中なら「読み込み中...」と出し、終わっていればリストを表示する三項演算子 */}
      {loading ? (
        <p>データを読み込み中...</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {/* todos リストをひとつずつループして、画面のパーツ（li）に変換する */}
          {todos.map((todo) => (
            <li
              key={todo.id} // Reactがリストを識別するために必須の一意のキー
              style={{
                padding: '8px',
                borderBottom: '1px solid #ccc',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
              }}
              // 行全体をクリックしてもチェックが切り替わるようにする
              onClick={() => handleCompletedTodo(todo.id)}
            >
              {/* チェックボックス */}
              <input
                type="checkbox"
                checked={todo.completed} // completed が true ならチェックが入る
                onChange={() => {}}     // 親要素の onClick に処理を任せるため空にしておく
                style={{ cursor: 'pointer', width: '18px', height: '18px' }}
              />
              
              {/* タスクのタイトル（完了していたら打ち消し線をつけて灰色にする） */}
              <span
                style={{
                  textDecoration: todo.completed ? 'line-through' : 'none',
                  color: todo.completed ? '#888' : '#000',
                }}
              >
                {todo.title}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default App