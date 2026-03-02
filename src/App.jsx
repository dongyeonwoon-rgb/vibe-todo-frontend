import { useState, useEffect } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/todos'

function App() {
  const [todos, setTodos] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchTodos()
  }, [])

  async function fetchTodos() {
    try {
      const res = await fetch(API_URL)
      const json = await res.json()
      setTodos(json.data || [])
    } catch {
      setError('할일 목록을 불러오지 못했습니다.')
    }
  }

  async function handleAdd(e) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      })
      if (!res.ok) {
        const json = await res.json()
        throw new Error(json.error || '추가 실패')
      }
      setTitle('')
      setDescription('')
      await fetchTodos()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id) {
    setError('')
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('삭제 실패')
      setTodos(todos.filter(t => t._id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  function startEdit(todo) {
    setEditingId(todo._id)
    setEditTitle(todo.title)
    setEditDescription(todo.description || '')
  }

  function cancelEdit() {
    setEditingId(null)
    setEditTitle('')
    setEditDescription('')
  }

  async function handleUpdate(id) {
    if (!editTitle.trim()) return
    setError('')
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editTitle, description: editDescription }),
      })
      if (!res.ok) {
        const json = await res.json()
        throw new Error(json.error || '수정 실패')
      }
      cancelEdit()
      await fetchTodos()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="app">
      <h1 className="app-title">할일 목록</h1>

      <form className="add-form" onSubmit={handleAdd}>
        <input
          className="input"
          type="text"
          placeholder="제목 (필수)"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <input
          className="input"
          type="text"
          placeholder="설명 (선택)"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
        <button className="btn btn-add" type="submit" disabled={loading}>
          {loading ? '추가 중...' : '추가'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <ul className="todo-list">
        {todos.length === 0 && <p className="empty">할일이 없습니다.</p>}
        {todos.map(todo => (
          <li key={todo._id} className="todo-item">
            {editingId === todo._id ? (
              <div className="edit-form">
                <input
                  className="input"
                  type="text"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                />
                <input
                  className="input"
                  type="text"
                  placeholder="설명"
                  value={editDescription}
                  onChange={e => setEditDescription(e.target.value)}
                />
                <div className="btn-group">
                  <button className="btn btn-save" onClick={() => handleUpdate(todo._id)}>저장</button>
                  <button className="btn btn-cancel" onClick={cancelEdit}>취소</button>
                </div>
              </div>
            ) : (
              <div className="todo-content">
                <div className="todo-text">
                  <span className="todo-title">{todo.title}</span>
                  {todo.description && <span className="todo-desc">{todo.description}</span>}
                </div>
                <div className="btn-group">
                  <button className="btn btn-edit" onClick={() => startEdit(todo)}>수정</button>
                  <button className="btn btn-delete" onClick={() => handleDelete(todo._id)}>삭제</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
