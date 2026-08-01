import { useState, useEffect, useCallback } from 'react'
import NoteForm from './components/NoteForm'
import NoteCard from './components/NoteCard'
import './App.css'

const API_BASE = 'http://localhost:3000/api/notes'

export default function App() {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('studymate-dark') === 'true'
  })

  // Apply dark mode
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
    localStorage.setItem('studymate-dark', darkMode)
  }, [darkMode])

  const fetchNotes = useCallback(async () => {
    try {
      setError('')
      const res = await fetch(API_BASE)
      if (!res.ok) throw new Error('Failed to load notes')
      const data = await res.json()
      setNotes(data)
    } catch (err) {
      setError(err.message || 'Failed to load notes. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  const handleAdd = async (noteData) => {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noteData),
    })
    if (!res.ok) {
      const data = await res.json()
      throw new Error(data.error || 'Failed to create note')
    }
    await fetchNotes()
    setShowForm(false)
  }

  const handleUpdate = async (noteData) => {
    const res = await fetch(`${API_BASE}/${editingNote._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noteData),
    })
    if (!res.ok) {
      const data = await res.json()
      throw new Error(data.error || 'Failed to update note')
    }
    await fetchNotes()
    setEditingNote(null)
  }

  const handleDelete = async (id) => {
    const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error('Failed to delete note')
    await fetchNotes()
  }

  const handleEdit = (note) => {
    setEditingNote(note)
    setShowForm(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancelEdit = () => {
    setEditingNote(null)
  }

  const handleSummarize = async (id) => {
    const res = await fetch(`${API_BASE}/${id}/summarize`, { method: 'POST' })
    if (!res.ok) throw new Error('Failed to summarize')
    await fetchNotes()
  }

  const handleQuiz = async (id) => {
    const res = await fetch(`${API_BASE}/${id}/quiz`, { method: 'POST' })
    if (!res.ok) throw new Error('Failed to generate quiz')
    await fetchNotes()
  }

  const filtered = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.subject.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-inner">
          <a href="/" className="logo">
            <span className="logo-icon">S</span>
            <span className="logo-text">StudyMate</span>
          </a>
          <div className="nav-right">
            <button
              className="btn btn-ghost theme-toggle"
              onClick={() => setDarkMode((v) => !v)}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
            <span className="nav-badge">React Client</span>
          </div>
        </div>
      </nav>

      <div className="container">
        <div className="header">
          <div>
            <h1>📚 My Notes</h1>
            <p>Organize and manage your study materials</p>
          </div>
          <div className="header-buttons">
            <button
              className="btn btn-primary"
              onClick={() => { setShowForm((v) => !v); editingNote && setEditingNote(null) }}
            >
              {showForm ? '✕ Close Form' : '＋ New Note'}
            </button>
          </div>
        </div>

        {editingNote && (
          <div className="form-wrapper fade-in" key={`edit-${editingNote._id}`}>
            <h2>✏️ Edit Note</h2>
            <NoteForm
              onSubmit={handleUpdate}
              initialValues={editingNote}
              onCancel={handleCancelEdit}
              submitLabel="💾 Update Note"
            />
          </div>
        )}

        {showForm && !editingNote && (
          <div className="form-wrapper fade-in">
            <h2>📝 Create New Note</h2>
            <NoteForm onSubmit={handleAdd} />
          </div>
        )}

        <div className="search-wrapper fade-in" style={{ animationDelay: '0.1s' }}>
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search notes by title or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        {loading && (
          <div className="state-message">
            <div className="spinner" />
            <p>Loading your notes...</p>
          </div>
        )}

        {error && !loading && (
          <div className="state-message fade-in">
            <div className="error-icon">⚠️</div>
            <h3>Something went wrong</h3>
            <p>{error}</p>
            <button className="btn btn-primary" onClick={fetchNotes}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && notes.length === 0 && (
          <div className="state-message fade-in">
            <div className="empty-icon">📝</div>
            <h3>No notes yet</h3>
            <p>Add your first study note to get started!</p>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && notes.length > 0 && (
          <div className="state-message fade-in">
            <p>No notes match your search.</p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="notes-grid">
            {filtered.map((note, i) => (
              <div
                key={note._id}
                className="card-enter"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <NoteCard
                  note={note}
                  onDelete={handleDelete}
                  onEdit={handleEdit}
                  onSummarize={handleSummarize}
                  onQuiz={handleQuiz}
                />
              </div>
            ))}
          </div>
        )}

        <footer className="footer">
          <div className="footer-content">
            <div className="footer-brand">
              <span className="footer-logo-icon">S</span>
              <span>StudyMate</span>
            </div>
            <p className="footer-copy">&copy; {new Date().getFullYear()} StudyMate. All rights reserved.</p>
            <p className="footer-credit">
              Developed by <span className="developer-name">Sachil Hirusha</span>
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
}
