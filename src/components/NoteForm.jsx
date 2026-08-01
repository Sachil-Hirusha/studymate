'use client';

import { useState } from 'react';

export default function NoteForm({ onSubmit, initialValues, onCancel }) {
  const [title, setTitle] = useState(initialValues?.title || '');
  const [subject, setSubject] = useState(initialValues?.subject || '');
  const [content, setContent] = useState(initialValues?.content || '');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    if (!subject.trim()) newErrors.subject = 'Subject is required';
    if (!content.trim()) newErrors.content = 'Content is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ title: title.trim(), subject: subject.trim(), content: content.trim() });
      if (!initialValues) {
        setTitle('');
        setSubject('');
        setContent('');
      }
    } catch (err) {
      setErrors({ submit: err.message || 'Failed to save note' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="animate-fade-in-up space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-1.5">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => { setTitle(e.target.value); setErrors({}); }}
          placeholder="e.g., React Hooks Overview"
          className={`w-full px-4 py-2.5 rounded-xl border bg-white text-gray-900 placeholder-gray-400 shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
            errors.title ? 'border-red-300 ring-2 ring-red-100' : 'border-gray-200 hover:border-gray-300'
          }`}
        />
        {errors.title && <p className="mt-1 text-sm text-red-500 animate-fade-in">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="subject" className="block text-sm font-semibold text-gray-700 mb-1.5">
          Subject
        </label>
        <input
          id="subject"
          type="text"
          value={subject}
          onChange={(e) => { setSubject(e.target.value); setErrors({}); }}
          placeholder="e.g., Computer Science"
          className={`w-full px-4 py-2.5 rounded-xl border bg-white text-gray-900 placeholder-gray-400 shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
            errors.subject ? 'border-red-300 ring-2 ring-red-100' : 'border-gray-200 hover:border-gray-300'
          }`}
        />
        {errors.subject && <p className="mt-1 text-sm text-red-500 animate-fade-in">{errors.subject}</p>}
      </div>

      <div>
        <label htmlFor="content" className="block text-sm font-semibold text-gray-700 mb-1.5">
          Content
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => { setContent(e.target.value); setErrors({}); }}
          placeholder="Write your study notes here..."
          rows={6}
          className={`w-full px-4 py-2.5 rounded-xl border bg-white text-gray-900 placeholder-gray-400 shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none ${
            errors.content ? 'border-red-300 ring-2 ring-red-100' : 'border-gray-200 hover:border-gray-300'
          }`}
        />
        {errors.content && <p className="mt-1 text-sm text-red-500 animate-fade-in">{errors.content}</p>}
      </div>

      {errors.submit && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm animate-fade-in">
          {errors.submit}
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-md shadow-indigo-200 hover:shadow-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Saving...
            </span>
          ) : initialValues ? 'Update Note' : 'Add Note'}
        </button>
        {initialValues && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all duration-200"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
