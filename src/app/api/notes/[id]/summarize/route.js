import { connectDB } from '@/lib/mongodb';
import Note from '@/models/Note';
import { getSummary } from '@/lib/deepseek';

export async function POST(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;

    const note = await Note.findById(id);
    if (!note) {
      return Response.json({ error: 'Note not found' }, { status: 404 });
    }

    const summary = await getSummary(note.content);

    note.summary = {
      bullets: summary.bullets || [],
      quizQuestion: summary.quizQuestion || '',
    };
    await note.save();

    return Response.json(note);
  } catch (error) {
    if (error.name === 'CastError') {
      return Response.json({ error: 'Note not found' }, { status: 404 });
    }
    if (error.status === 401) {
      return Response.json({ error: 'Invalid DeepSeek API key. Check your configuration.' }, { status: 401 });
    }
    if (error.status === 429) {
      return Response.json({ error: 'DeepSeek rate limit reached. Please try again later.' }, { status: 429 });
    }
    console.error('Summarize error:', error);
    return Response.json({ error: error.message || 'Failed to generate summary' }, { status: 500 });
  }
}
