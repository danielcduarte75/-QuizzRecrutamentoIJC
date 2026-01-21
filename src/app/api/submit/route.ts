import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { analyzeCandidate } from '@/lib/ai';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email, answers } = body;

        if (!name || !email || !answers) {
            return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
        }

        // Check if candidate exists (unique email constraint)
        const existing = db.candidate.findByEmail(email);
        if (existing) {
            return NextResponse.json({ message: 'Email already registered' }, { status: 409 });
        }

        // Load questions to get question text for AI context
        const questions = db.question.findActive();

        // Build Q&A array for AI analysis
        const questionAnswers = questions
            .filter(q => answers[q.id])
            .map(q => {
                const selectedOption = q.options.find(o => o.value === answers[q.id]);
                return {
                    category: q.category,
                    question: q.text,
                    selectedOption: selectedOption?.label || answers[q.id],
                };
            });

        // Call AI to analyze candidate
        console.log(`[AI] Analyzing candidate: ${name} with ${questionAnswers.length} answers`);
        const aiResult = await analyzeCandidate(name, questionAnswers);
        console.log(`[AI] Analysis complete. Archetype: ${aiResult.archetype}, Culture Fit: ${aiResult.cultureFitScore}%`);

        const reportId = crypto.randomUUID();
        const candidateId = crypto.randomUUID();

        // Create Candidate
        db.candidate.create({
            id: candidateId,
            name,
            email,
            reportId,
        });

        // Create Report with AI-generated content
        db.report.create({
            id: reportId,
            candidateId,
            status: 'READY',
            answers,
            archetype: aiResult.archetype,
            summary: aiResult.summary,
            traits: aiResult.traits,
            strengths: aiResult.strengths,
            areasToExplore: aiResult.areasToExplore,
            cultureFitScore: aiResult.cultureFitScore,
            cultureFitNotes: aiResult.cultureFitNotes,
        });

        // Simulate Email log
        console.log(`[EMAIL SIMULATION] Sent report link to ${email}: /report/${reportId}`);

        return NextResponse.json({
            success: true,
            reportId,
            archetype: aiResult.archetype,
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
