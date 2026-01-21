import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/submissions - List all submissions with candidate and report data
export async function GET() {
    const candidates = db.candidate.findAll();
    const reports = db.report.findAll();

    // Merge candidate and report data
    const submissions = candidates.map(candidate => {
        const report = reports.find(r => r.id === candidate.reportId);
        return {
            id: candidate.id,
            name: candidate.name,
            email: candidate.email,
            createdAt: candidate.createdAt,
            reportId: candidate.reportId,
            archetype: report?.archetype || 'Unknown',
            categoryScores: report?.categoryScores || {},
        };
    });

    return NextResponse.json(submissions);
}
