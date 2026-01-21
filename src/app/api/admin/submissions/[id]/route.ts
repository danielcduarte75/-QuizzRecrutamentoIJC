import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

type Props = {
    params: Promise<{ id: string }>;
};

// GET /api/admin/submissions/[id] - Get single submission detail
export async function GET(request: Request, { params }: Props) {
    const { id } = await params;

    const candidate = db.candidate.findById(id);
    if (!candidate) {
        return NextResponse.json({ message: 'Submission not found' }, { status: 404 });
    }

    const report = db.report.findById(candidate.reportId);
    const questions = db.question.findAll();

    return NextResponse.json({
        candidate,
        report,
        questions, // For displaying which questions were answered
    });
}
