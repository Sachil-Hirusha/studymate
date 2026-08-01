'use client';

import { useState, useEffect, useCallback } from 'react';
import NoteForm from '@/components/NoteForm';
import NoteList from '@/components/NoteList';

const API_BASE = '/api/notes';

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function loadNotes() {
      try {
        setError('');
        const res = await fetch(API_BASE);
        if (!res.ok) throw new Error('Failed to load notes');
        const data = await res.json();
        if (!cancelled) setNotes(data);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load notes. Is the database connected?');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadNotes();
    return () => { cancelled = true; };
  }, []);

  const refreshNotes = useCallback(async () => {
    try {
      setError('');
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error('Failed to load notes');
      const data = await res.json();
      setNotes(data);
    } catch (err) {
      setError(err.message || 'Failed to load notes. Is the database connected?');
    }
  }, []);

  const handleAdd = async (noteData) => {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noteData),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to create note');
    }
    await refreshNotes();
    setShowForm(false);
  };

  const handleUpdate = async (noteData) => {
    const res = await fetch(`${API_BASE}/${editingNote._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noteData),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to update note');
    }
    await refreshNotes();
    setEditingNote(null);
  };

  const handleDelete = async (id) => {
    const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to delete note');
    }
    await refreshNotes();
  };

  const handleSummarize = async (id) => {
    const res = await fetch(`${API_BASE}/${id}/summarize`, { method: 'POST' });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to summarize note');
    }
    await refreshNotes();
  };

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-in-up">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">📚 My Notes</h1>
          <p className="text-gray-500 mt-1">Organize and summarize your study materials</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditingNote(null); }}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-md shadow-indigo-200 hover:shadow-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
        >
          {showForm ? '✕ Close Form' : '＋ New Note'}
        </button>
      </div>

      {(showForm || editingNote) && (
        <div className="mb-8 p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            {editingNote ? '✏️ Edit Note' : '📝 Create New Note'}
          </h2>
          <NoteForm
            key={editingNote ? editingNote._id : 'new'}
            onSubmit={editingNote ? handleUpdate : handleAdd}
            initialValues={editingNote}
            onCancel={() => setEditingNote(null)}
          />
        </div>
      )}

      <div className="mb-6 animate-fade-in-up stagger-2" style={{ animationFillMode: 'backwards' }}>
        <div className="relative">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes by title or subject..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent hover:border-gray-300"
          />
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin-slow mb-4" />
          <p className="text-gray-400 animate-pulse-soft">Loading your notes...</p>
        </div>
      )}

      {error && !loading && (
        <div className="text-center py-16 animate-fade-in">
          <div className="text-5xl mb-4">⚠️</div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Something went wrong</h3>
          <p className="text-gray-400 mb-4">{error}</p>
          <button
            onClick={refreshNotes}
            className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <NoteList
          notes={filteredNotes}
          onDelete={handleDelete}
          onEdit={(note) => { setEditingNote(note); setShowForm(false); }}
          onSummarize={handleSummarize}
        />
      )}

      {!loading && !error && filteredNotes.length === 0 && notes.length > 0 && (
        <div className="text-center py-12 animate-fade-in">
          <p className="text-gray-400">No notes match your search.</p>
        </div>
      )}
    </div>
  );
}
