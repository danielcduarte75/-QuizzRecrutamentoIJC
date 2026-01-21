import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/quiz/questions - Get active questions for the quiz
export async function GET() {
    const questions = db.question.findActive();

    // Format for frontend (remove weights from options to not expose scoring logic)
    const formattedQuestions = questions.map(q => ({
        id: q.id,
        category: q.category,
        text: q.text,
        options: q.options.map(opt => ({
            label: opt.label,
            value: opt.value,
        })),
    }));

    return NextResponse.json(formattedQuestions);
}
