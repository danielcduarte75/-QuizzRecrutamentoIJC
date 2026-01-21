import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data.json');

// ============ TYPES ============

export type QuestionOption = {
    label: string;
    value: string;
    weights: Record<string, number>; // e.g., { Leadership: 3, Communication: 1 }
};

export type Question = {
    id: string;
    category: string;
    text: string;
    options: QuestionOption[];
    order: number;
    active: boolean;
    createdAt: string;
    updatedAt: string;
};

export type Candidate = {
    id: string;
    name: string;
    email: string;
    reportId: string;
    createdAt: string;
};

export type Report = {
    id: string;
    candidateId: string;
    status: 'PENDING' | 'READY';
    answers: Record<string, string>; // questionId -> selected option value
    // AI-generated fields
    archetype: string;
    summary: string;
    traits: { category: string; description: string; score: number }[];
    strengths: string[];
    areasToExplore: string[];
    // Internal only (not shown to candidate)
    cultureFitScore: number;
    cultureFitNotes: string;
    createdAt: string;
};

type Schema = {
    questions: Question[];
    candidates: Candidate[];
    reports: Report[];
};

// ============ DB HELPERS ============

function readDb(): Schema {
    if (!fs.existsSync(DB_PATH)) {
        return { questions: [], candidates: [], reports: [] };
    }
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    try {
        const parsed = JSON.parse(data);
        return {
            questions: parsed.questions || [],
            candidates: parsed.candidates || [],
            reports: parsed.reports || [],
        };
    } catch {
        return { questions: [], candidates: [], reports: [] };
    }
}

function writeDb(data: Schema) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ============ DB OPERATIONS ============

export const db = {
    // ---------- QUESTIONS ----------
    question: {
        findAll: (): Question[] => {
            return readDb().questions.sort((a, b) => a.order - b.order);
        },
        findActive: (): Question[] => {
            return readDb().questions.filter(q => q.active).sort((a, b) => a.order - b.order);
        },
        findById: (id: string): Question | null => {
            return readDb().questions.find(q => q.id === id) || null;
        },
        create: (data: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>): Question => {
            const dbData = readDb();
            const now = new Date().toISOString();
            const newQuestion: Question = {
                ...data,
                id: crypto.randomUUID(),
                createdAt: now,
                updatedAt: now,
            };
            dbData.questions.push(newQuestion);
            writeDb(dbData);
            return newQuestion;
        },
        update: (id: string, data: Partial<Omit<Question, 'id' | 'createdAt'>>): Question | null => {
            const dbData = readDb();
            const index = dbData.questions.findIndex(q => q.id === id);
            if (index === -1) return null;
            const updated: Question = {
                ...dbData.questions[index],
                ...data,
                updatedAt: new Date().toISOString(),
            };
            dbData.questions[index] = updated;
            writeDb(dbData);
            return updated;
        },
        delete: (id: string): boolean => {
            const dbData = readDb();
            const initialLength = dbData.questions.length;
            dbData.questions = dbData.questions.filter(q => q.id !== id);
            if (dbData.questions.length < initialLength) {
                writeDb(dbData);
                return true;
            }
            return false;
        },
    },

    // ---------- CANDIDATES ----------
    candidate: {
        findAll: (): Candidate[] => {
            return readDb().candidates.sort((a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
        },
        findById: (id: string): Candidate | null => {
            return readDb().candidates.find(c => c.id === id) || null;
        },
        findByEmail: (email: string): Candidate | null => {
            return readDb().candidates.find(c => c.email === email) || null;
        },
        findByReportId: (reportId: string): Candidate | null => {
            return readDb().candidates.find(c => c.reportId === reportId) || null;
        },
        create: (data: Omit<Candidate, 'createdAt'>): Candidate => {
            const dbData = readDb();
            const newCandidate: Candidate = { ...data, createdAt: new Date().toISOString() };
            dbData.candidates.push(newCandidate);
            writeDb(dbData);
            return newCandidate;
        },
    },

    // ---------- REPORTS ----------
    report: {
        findAll: (): Report[] => {
            return readDb().reports.sort((a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
        },
        findById: (id: string): Report | null => {
            return readDb().reports.find(r => r.id === id) || null;
        },
        create: (data: Omit<Report, 'createdAt'>): Report => {
            const dbData = readDb();
            const newReport: Report = { ...data, createdAt: new Date().toISOString() };
            dbData.reports.push(newReport);
            writeDb(dbData);
            return newReport;
        },
    },
};
