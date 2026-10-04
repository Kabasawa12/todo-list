import { useEffect, useState } from 'react'
import './App.css'

// 1. Python(FastAPI) の Todo モデルに合わせた TypeScript の型定義
type Todo = {
  id: number
  title: string
  description: string
  completed: boolean
}

function App() {
  // 2. API から取得した Todo リストを保持する State
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  // 3. 画面が表示されたタイミングで Python API からデータを持ってくる
  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/todos')
      .then((res) => res.json())
      .then((data: Todo[]) => {
        setTodos(data)
        setLoading(false)
      })
  }, [])

  return (
    <div style={{padding: '20px', fontFamily: 'sans-serif'}}>
      <h1>Todo アプリ</h1>

      {loading ?(
        <p >データを読み込み中...</p>
      ) : (
        <ul style={{listStyle: 'none', padding: 0}}>
          {todos.map((todo) => (
            <li
              key={todo.id}
              style={{
                padding: '8px',
                borderBottom: '1px solid #ccc',
                textDecoration: todo.completed ? 'line-through' : 'none',
              }}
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