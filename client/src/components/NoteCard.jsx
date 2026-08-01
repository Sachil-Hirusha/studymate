import { useState } from 'react'

export default function NoteCard({ note, onDelete, onEdit, onSummarize, onQuiz }) {
  const [deleting, setDeleting] = useState(false)
  const [summarizing, setSummarizing] = useState(false)
  const [quizzing, setQuizzing] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Delete this note?')) return
    setDeleting(true)
    try { await onDelete(note._id) } catch { setDeleting(false) }
  }

  const handleSummarize = async () => {
    setSummarizing(true)
    try { await onSummarize(note._id) } catch { setSummarizing(false) }
  }

  const handleQuiz = async () => {
    setQuizzing(true)
    try {
      await onQuiz(note._id)
      setQuizAnswers({})
      setQuizSubmitted(false)
    } catch { setQuizzing(false) }
  }

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })

  const hasSummary = note.summary?.bullets?.length > 0
  const hasQuiz = note.quiz?.questions?.length > 0

  const handleQuizAnswer = (qIndex, optionIndex) => {
    setQuizAnswers(prev => ({ ...prev, [qIndex]: optionIndex }))
  }

  const checkQuiz = () => {
    setQuizSubmitted(true)
  }

  const quizScore = note.quiz?.questions ? note.quiz.questions.filter((q, i) => quizAnswers[i] === q.correctIndex).length : 0
  const quizTotal = note.quiz?.questions?.length || 0

  return (
    <div className={`note-card ${expanded ? 'note-expanded' : ''}`}>
      <div className="note-header">
        <h3>{note.title}</h3>
        <span className="note-date">{formatDate(note.createdAt)}</span>
      </div>

      <span className="note-subject">{note.subject}</span>

      <p className="note-content">{note.content}</p>

      {/* Summary display */}
      {summarizing && (
        <div className="note-ai-loading">
          <span className="spinner-sm" /> Summarizing...
        </div>
      )}
      {hasSummary && !summarizing && (
        <div className="note-summary fade-in">
          <div className="summary-label">✨ AI Summary</div>
          <ul className="summary-bullets">
            {note.summary.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          <div className="summary-quiz-question">
            <strong>🧠 Quiz:</strong> {note.summary.quizQuestion}
          </div>
        </div>
      )}

      {/* Quiz display */}
      {quizzing && (
        <div className="note-ai-loading">
          <span className="spinner-sm" /> Generating quiz...
        </div>
      )}
      {hasQuiz && !quizzing && (
        <div className="note-quiz fade-in">
          <div className="quiz-label">🎯 AI Quiz ({quizSubmitted ? `${quizScore}/${quizTotal}` : `${quizTotal} questions`})</div>
          {note.quiz.questions.map((q, qi) => (
            <div key={qi} className="quiz-item">
              <p className="quiz-question">{qi + 1}. {q.question}</p>
              <div className="quiz-options">
                {q.options.map((opt, oi) => {
                  let optClass = 'quiz-option'
                  if (quizSubmitted) {
                    if (oi === q.correctIndex) optClass += ' quiz-correct'
                    else if (quizAnswers[qi] === oi && oi !== q.correctIndex) optClass += ' quiz-wrong'
                  } else if (quizAnswers[qi] === oi) {
                    optClass += ' quiz-selected'
                  }
                  return (
                    <label key={oi} className={optClass}>
                      <input
                        type="radio"
                        name={`quiz-${note._id}-${qi}`}
                        checked={quizAnswers[qi] === oi}
                        onChange={() => handleQuizAnswer(qi, oi)}
                        disabled={quizSubmitted}
                      />
                      <span>{opt}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          ))}
          {!quizSubmitted && (
            <button className="btn btn-accent btn-sm" onClick={checkQuiz} disabled={Object.keys(quizAnswers).length < quizTotal}>
              Check Answers
            </button>
          )}
          {quizSubmitted && (
            <button className="btn btn-accent btn-sm" onClick={() => { setQuizSubmitted(false); setQuizAnswers({}) }}>
              Try Again
            </button>
          )}
        </div>
      )}

      <div className="note-actions">
        <div className="note-actions-left">
          <button className="btn btn-ghost" onClick={() => setExpanded(!expanded)}>
            {expanded ? '📦 Collapse' : '📖 Expand'}
          </button>
        </div>
        <div className="note-actions-right">
          <button className="btn btn-accent" onClick={handleSummarize} disabled={summarizing || quizzing}>
            {summarizing ? 'Summarizing…' : '✨ Summarize'}
          </button>
          <button className="btn btn-accent" onClick={handleQuiz} disabled={quizzing || summarizing}>
            {quizzing ? 'Generating…' : '🎯 Quiz'}
          </button>
          <button className="btn btn-ghost" onClick={() => onEdit(note)}>
            ✏️ Edit
          </button>
          <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : '🗑️ Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}
