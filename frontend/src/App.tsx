import { useEffect, useState } from 'react'
import './App.css'

// 1. Python(FastAPI) の Todo モデルに合わせた TypeScript の型定義
type Todo = {
  id: number
  title: string
  description?: string
  completed: boolean
}

function App() {
  // 2. API から取得した Todo リストを保持する State
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  // 入力したテキストを保持するState
  const [newTitle, setNewTitle] = useState<string>('')

  // 3. 画面が表示されたタイミングで Python API からデータを持ってくる
  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/todos')
      .then((res) => res.json())
      .then((data: Todo[]) => {
        setTodos(data)
        setLoading(false)
      })
  }, [])

  // 4. 追加ボタンが押された時に実行される関数
  const handleAddTodo = () => {
    if (!newTitle.trim()) return // 未入力なら何もしない

    fetch('http://127.0.0.1:8000/api/todos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json', // JSON形式で送信することを明示
      },
      body: JSON.stringify({ title: newTitle }), // 送信するデータをJSON形式に変換
    })
      .then((res) => res.json()) // レスポンスをJSON形式に変換
      .then((newTodo: Todo) => {
        // 1. todosのStateに新しいTodoを追加
        setTodos([...todos, newTodo])
        // 2. titleのStateを空にする
        setNewTitle('')
      })
  }

// タスクの終了状態を反映させる関数
// メソッドはPATCHを使用し、サーバー側でタスクの完了状態を反転させる
// シンプルな設計なため、headersは不要。サーバー側にIDだけを送信する
  const handleCompletedTodo = (id: number) => {
    fetch(`http://127.0.0.1:8000/api/todos/${id}`, {method: 'patch'})
      .then((res) => res.json())
      .then((updatedTodo: Todo) => {
        // updateするTodoについて、IDが一致するTodoのみ、完了状態を更新する
        setTodos(
            todos.map((todo) => (todo.id === updatedTodo.id ? updatedTodo: todo))
        );
      });
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Todo アプリ</h1>

      {/* 入力フォーム */}
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="新しいTodoを入力..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          style={{ padding: '8px', marginRight: '8px', width: '250px' }}
        />
        <button style={{ padding: '8px 16px' }} onClick={handleAddTodo}>
          追加
        </button>
      </div>

      {loading ? (
        <p>データを読み込み中...</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {todos.map((todo) => (
            <li
              key={todo.id}
              style={{
                padding: '8px',
                borderBottom: '1px solid #ccc',
                textDecoration: todo.completed ? 'line-through' : 'none',
              }}
              onClick={() => handleCompletedTodo(todo.id)}
            >
              {todo.completed ? '✅' : '❌'} {todo.title}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default App