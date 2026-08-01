import { connectDB } from '@/lib/mongodb';
import Note from '@/models/Note';

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;

    const note = await Note.findByIdAndDelete(id);
    if (!note) {
      return Response.json({ error: 'Note not found' }, { status: 404 });
    }

    return Response.json({ message: 'Note deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return Response.json({ error: 'Note not found' }, { status: 404 });
    }
    return Response.json({ error: 'Failed to delete note' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();

    if (body.title !== undefined && !body.title.trim()) {
      return Response.json({ error: 'Title cannot be empty' }, { status: 400 });
    }
    if (body.subject !== undefined && !body.subject.trim()) {
      return Response.json({ error: 'Subject cannot be empty' }, { status: 400 });
    }
    if (body.content !== undefined && !body.content.trim()) {
      return Response.json({ error: 'Content cannot be empty' }, { status: 400 });
    }

    const updateData = {};
    if (body.title !== undefined) updateData.title = body.title.trim();
    if (body.subject !== undefined) updateData.subject = body.subject.trim();
    if (body.content !== undefined) updateData.content = body.content.trim();

    const note = await Note.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!note) {
      return Response.json({ error: 'Note not found' }, { status: 404 });
    }

    return Response.json(note);
  } catch (error) {
    if (error.name === 'CastError') {
      return Response.json({ error: 'Note not found' }, { status: 404 });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return Response.json({ error: messages.join(', ') }, { status: 400 });
    }
    return Response.json({ error: 'Failed to update note' }, { status: 500 });
  }
}
