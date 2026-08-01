import { useState } from 'react'

export default function NoteCard({ note, onDelete }) {
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Delete this note?')) return
    setDeleting(true)
    try {
      await onDelete(note._id)
    } catch {
      setDeleting(false)
    }
  }

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })

  return (
    <div className="note-card">
      <div className="note-header">
        <h3>{note.title}</h3>
        <span className="note-date">{formatDate(note.createdAt)}</span>
      </div>

      <span className="note-subject">{note.subject}</span>

      <p className="note-content">{note.content}</p>

      <div className="note-actions">
        <button
          className="btn btn-danger"
          onClick={handleDelete}
          disabled={deleting}
        >
          {deleting ? 'Deleting...' : '🗑️ Delete'}
        </button>
      </div>
    </div>
  )
}
