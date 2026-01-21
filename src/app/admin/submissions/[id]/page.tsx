"use client";

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, Calendar, Award, Shield, TrendingUp, AlertCircle } from 'lucide-react';
import styles from './page.module.css';

type Props = {
    params: Promise<{ id: string }>;
};

type Trait = {
    category: string;
    description: string;
    score: number;
};

type SubmissionDetail = {
    candidate: {
        id: string;
        name: string;
        email: string;
        createdAt: string;
        reportId: string;
    };
    report: {
        archetype: string;
        summary: string;
        traits: Trait[];
        strengths: string[];
        areasToExplore: string[];
        cultureFitScore: number;
        cultureFitNotes: string;
        answers: Record<string, string>;
    };
    questions: Array<{
        id: string;
        category: string;
        text: string;
        options: Array<{ label: string; value: string }>;
    }>;
};

export default function SubmissionDetailPage({ params }: Props) {
    const { id } = use(params);
    const [data, setData] = useState<SubmissionDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`/api/admin/submissions/${id}`)
            .then(res => res.json())
            .then(result => {
                setData(result);
                setLoading(false);
            });
    }, [id]);

    if (loading) return <div className={styles.loading}>Loading...</div>;
    if (!data || !data.candidate) return <div className={styles.loading}>Submission not found</div>;

    const { candidate, report, questions } = data;

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('pt-PT', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getFitColor = (score: number) => {
        if (score >= 75) return '#10b981';
        if (score >= 50) return '#f59e0b';
        return '#ef4444';
    };

    return (
        <div className={styles.container}>
            <Link href="/admin/submissions" className={styles.backLink}>
                <ArrowLeft size={16} /> Back to Submissions
            </Link>

            <div className={styles.header}>
                <div className={styles.candidateInfo}>
                    <h1 className={styles.candidateName}>{candidate.name}</h1>
                    <div className={styles.meta}>
                        <span><Mail size={14} /> {candidate.email}</span>
                        <span><Calendar size={14} /> {formatDate(candidate.createdAt)}</span>
                    </div>
                </div>
                <div className={styles.archetypeBadge}>
                    <Award size={20} />
                    <span>{report?.archetype || 'Unknown'}</span>
                </div>
            </div>

            {/* INTERNAL: Culture Fit Score - Only visible to Admin */}
            <div className={styles.fitCard}>
                <div className={styles.fitHeader}>
                    <Shield size={18} />
                    <span>Internal Assessment (HR Only)</span>
                </div>
                <div className={styles.fitContent}>
                    <div className={styles.fitScore} style={{ borderColor: getFitColor(report.cultureFitScore || 0) }}>
                        <span className={styles.fitScoreValue} style={{ color: getFitColor(report.cultureFitScore || 0) }}>
                            {report.cultureFitScore || 0}%
                        </span>
                        <span className={styles.fitScoreLabel}>Culture Fit</span>
                    </div>
                    <div className={styles.fitNotes}>
                        <p>{report.cultureFitNotes || 'No AI notes available'}</p>
                    </div>
                </div>
            </div>

            <div className={styles.grid}>
                {/* AI Summary & Traits */}
                <div className={styles.reportCard}>
                    <h2 className={styles.sectionTitle}><TrendingUp size={16} /> AI Analysis</h2>
                    <p className={styles.summary}>{report.summary}</p>

                    <div className={styles.traitsSection}>
                        {(report.traits || []).map((trait, idx) => (
                            <div key={idx} className={styles.traitRow}>
                                <span className={styles.traitCategory}>{trait.category}</span>
                                <div className={styles.traitBarContainer}>
                                    <div
                                        className={styles.traitBarFill}
                                        style={{ width: `${trait.score}%` }}
                                    />
                                </div>
                                <span className={styles.traitScore}>{trait.score}%</span>
                            </div>
                        ))}
                    </div>

                    <div className={styles.listsGrid}>
                        <div>
                            <h4>Strengths</h4>
                            <ul className={styles.strengthList}>
                                {(report.strengths || []).map((s, i) => <li key={i}>✓ {s}</li>)}
                            </ul>
                        </div>
                        <div>
                            <h4>Areas to Explore</h4>
                            <ul className={styles.areaList}>
                                {(report.areasToExplore || []).map((a, i) => <li key={i}>→ {a}</li>)}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Answers Card */}
                <div className={styles.answersCard}>
                    <h2 className={styles.sectionTitle}><AlertCircle size={16} /> Answers</h2>
                    <div className={styles.answersList}>
                        {questions.map(q => {
                            const selectedValue = report?.answers?.[q.id];
                            const selectedOption = q.options.find(o => o.value === selectedValue);

                            return (
                                <div key={q.id} className={styles.answerItem}>
                                    <div className={styles.questionCategory}>{q.category}</div>
                                    <div className={styles.questionText}>{q.text}</div>
                                    <div className={styles.selectedAnswer}>
                                        {selectedOption ? selectedOption.label : 'No answer'}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className={styles.actions}>
                <Link href={`/report/${candidate.reportId}`} className={styles.viewReportBtn}>
                    View Public Report
                </Link>
            </div>
        </div>
    );
}
