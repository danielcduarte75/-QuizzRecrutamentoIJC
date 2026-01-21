import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/questions - List all questions
export async function GET() {
    const questions = db.question.findAll();
    return NextResponse.json(questions);
}

// POST /api/admin/questions - Create a new question
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { category, text, options, order = 0, active = true } = body;

        if (!category || !text || !options || !Array.isArray(options)) {
            return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
        }

        const question = db.question.create({
            category,
            text,
            options,
            order,
            active,
        });

        return NextResponse.json(question, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
