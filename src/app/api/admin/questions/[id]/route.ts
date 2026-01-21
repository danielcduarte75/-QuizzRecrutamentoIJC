import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

type Props = {
    params: Promise<{ id: string }>;
};

// GET /api/admin/questions/[id] - Get single question
export async function GET(request: Request, { params }: Props) {
    const { id } = await params;
    const question = db.question.findById(id);

    if (!question) {
        return NextResponse.json({ message: 'Question not found' }, { status: 404 });
    }

    return NextResponse.json(question);
}

// PUT /api/admin/questions/[id] - Update question
export async function PUT(request: Request, { params }: Props) {
    const { id } = await params;

    try {
        const body = await request.json();
        const updated = db.question.update(id, body);

        if (!updated) {
            return NextResponse.json({ message: 'Question not found' }, { status: 404 });
        }

        return NextResponse.json(updated);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}

// DELETE /api/admin/questions/[id] - Delete question
export async function DELETE(request: Request, { params }: Props) {
    const { id } = await params;

    const deleted = db.question.delete(id);

    if (!deleted) {
        return NextResponse.json({ message: 'Question not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
}
