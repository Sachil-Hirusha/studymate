'use client';

import NoteCard from './NoteCard';

export default function NoteList({ notes, onDelete, onEdit, onSummarize }) {
  if (!notes || notes.length === 0) {
    return (
      <div className="text-center py-16 animate-fade-in">
        <div className="text-6xl mb-4">📝</div>
        <h3 className="text-xl font-bold text-gray-700 mb-2">No notes yet</h3>
        <p className="text-gray-400">Add your first study note to get started!</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {notes.map((note, index) => (
        <div key={note._id} className={`stagger-${Math.min(index + 1, 5)} animate-scale-in`} style={{ animationFillMode: 'backwards' }}>
          <NoteCard
            note={note}
            onDelete={onDelete}
            onEdit={onEdit}
            onSummarize={onSummarize}
          />
        </div>
      ))}
    </div>
  );
}
