import { connectDB } from '@/lib/mongodb';
import Note from '@/models/Note';

export async function GET() {
  try {
    await connectDB();
    const notes = await Note.find({}).sort({ createdAt: -1 });
    return Response.json(notes);
  } catch (error) {
    return Response.json({ error: 'Failed to fetch notes' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    if (!body.title || !body.title.trim()) {
      return Response.json({ error: 'Title is required' }, { status: 400 });
    }
    if (!body.subject || !body.subject.trim()) {
      return Response.json({ error: 'Subject is required' }, { status: 400 });
    }
    if (!body.content || !body.content.trim()) {
      return Response.json({ error: 'Content is required' }, { status: 400 });
    }

    const note = await Note.create({
      title: body.title.trim(),
      subject: body.subject.trim(),
      content: body.content.trim(),
    });

    return Response.json(note, { status: 201 });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return Response.json({ error: messages.join(', ') }, { status: 400 });
    }
    return Response.json({ error: 'Failed to create note' }, { status: 500 });
  }
}
