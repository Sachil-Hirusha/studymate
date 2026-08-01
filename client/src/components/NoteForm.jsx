import { useState } from 'react'

export default function NoteForm({ onSubmit, initialValues, onCancel, submitLabel }) {
  const [title, setTitle] = useState(initialValues?.title || '')
  const [subject, setSubject] = useState(initialValues?.subject || '')
  const [content, setContent] = useState(initialValues?.content || '')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const isEdit = !!initialValues

  const validate = () => {
    const e = {}
    if (!title.trim()) e.title = 'Title is required'
    if (!subject.trim()) e.subject = 'Subject is required'
    if (!content.trim()) e.content = 'Content is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      await onSubmit({ title: title.trim(), subject: subject.trim(), content: content.trim() }, isEdit)
      if (!isEdit) {
        setTitle('')
        setSubject('')
        setContent('')
      }
    } catch (err) {
      setErrors({ submit: err.message || 'Failed to save note' })
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass = (field) =>
    `input ${errors[field] ? 'input-error' : ''}`

  return (
    <form onSubmit={handleSubmit} className="note-form">
      <div className="form-group">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          className={inputClass('title')}
          value={title}
          onChange={(e) => { setTitle(e.target.value); setErrors({}) }}
          placeholder="e.g., React Hooks Overview"
        />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="subject">Subject</label>
        <input
          id="subject"
          type="text"
          className={inputClass('subject')}
          value={subject}
          onChange={(e) => { setSubject(e.target.value); setErrors({}) }}
          placeholder="e.g., Computer Science"
        />
        {errors.subject && <span className="field-error">{errors.subject}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="content">Content</label>
        <textarea
          id="content"
          className={inputClass('content')}
          value={content}
          onChange={(e) => { setContent(e.target.value); setErrors({}) }}
          placeholder="Write your study notes here..."
          rows={6}
        />
        {errors.content && <span className="field-error">{errors.content}</span>}
      </div>

      {errors.submit && (
        <div className="error-banner">{errors.submit}</div>
      )}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? (
            <><span className="spinner-sm" /> Saving...</>
          ) : (
            submitLabel || (isEdit ? '💾 Update Note' : '＋ Add Note')
          )}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
