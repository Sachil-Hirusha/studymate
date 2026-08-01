'use client';

import { useState } from 'react';

export default function NoteCard({ note, onDelete, onEdit, onSummarize }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const [showSummary, setShowSummary] = useState(!!note.summary?.bullets?.length);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    setIsDeleting(true);
    try {
      await onDelete(note._id);
    } catch {
      setIsDeleting(false);
    }
  };

  const handleSummarize = async () => {
    setIsSummarizing(true);
    setSummaryError('');
    try {
      await onSummarize(note._id);
      setShowSummary(true);
    } catch (err) {
      setSummaryError(err.message || 'Failed to summarize');
    } finally {
      setIsSummarizing(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="animate-scale-in bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="text-lg font-bold text-gray-900 leading-tight">{note.title}</h3>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-600">
              {note.subject}
            </span>
          </div>
          <span className="text-xs text-gray-400 whitespace-nowrap">{formatDate(note.createdAt)}</span>
        </div>

        <p className="text-sm text-gray-600 line-clamp-3 mb-4 leading-relaxed">
          {note.content}
        </p>

        {showSummary && note.summary?.bullets?.length > 0 && (
          <div className="mb-4 p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100 animate-fade-in">
            <h4 className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">
              ✨ AI Summary
            </h4>
            <ul className="space-y-1.5">
              {note.summary.bullets.map((bullet, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
                  {bullet}
                </li>
              ))}
            </ul>
            {note.summary.quizQuestion && (
              <div className="mt-3 pt-3 border-t border-indigo-200">
                <p className="text-xs font-bold text-purple-600 uppercase tracking-wider mb-1">
                  🎯 Quiz Question
                </p>
                <p className="text-sm text-gray-700 italic">{note.summary.quizQuestion}</p>
              </div>
            )}
          </div>
        )}

        {summaryError && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm animate-fade-in">
            {summaryError}
          </div>
        )}

        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={handleSummarize}
            disabled={isSummarizing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-sm hover:shadow-md hover:from-amber-500 hover:to-orange-600 disabled:opacity-50 transition-all duration-200"
          >
            {isSummarizing ? (
              <>
                <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Summarizing...
              </>
            ) : (
              <>
                <span>✨</span> {showSummary ? 'Re-summarize' : 'Summarize'}
              </>
            )}
          </button>

          <button
            onClick={() => onEdit(note)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all duration-200"
          >
            ✏️ Edit
          </button>

          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="ml-auto px-3 py-1.5 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50 transition-all duration-200"
          >
            {isDeleting ? 'Deleting...' : '🗑️ Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
