"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye } from 'lucide-react';
import styles from './page.module.css';

type Submission = {
    id: string;
    name: string;
    email: string;
    createdAt: string;
    archetype: string;
    categoryScores: Record<string, number>;
};

const CATEGORIES = ['Leadership', 'Communication', 'Teamwork', 'Problem Solving', 'Adaptability'];

export default function SubmissionsPage() {
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/admin/submissions')
            .then(res => res.json())
            .then(data => {
                setSubmissions(data);
                setLoading(false);
            });
    }, []);

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('pt-PT', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) return <div className={styles.loading}>Loading...</div>;

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Submissions</h1>
            <p className={styles.subtitle}>{submissions.length} total submissions</p>

            {submissions.length === 0 ? (
                <div className={styles.empty}>
                    <p>No submissions yet.</p>
                </div>
            ) : (
                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Date</th>
                                <th>Archetype</th>
                                {CATEGORIES.map(cat => (
                                    <th key={cat} className={styles.scoreHeader}>{cat.slice(0, 4)}</th>
                                ))}
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {submissions.map(sub => (
                                <tr key={sub.id}>
                                    <td className={styles.name}>{sub.name}</td>
                                    <td className={styles.email}>{sub.email}</td>
                                    <td>{formatDate(sub.createdAt)}</td>
                                    <td>
                                        <span className={styles.archetype}>{sub.archetype}</span>
                                    </td>
                                    {CATEGORIES.map(cat => (
                                        <td key={cat} className={styles.scoreCell}>
                                            <div
                                                className={styles.scoreBar}
                                                style={{
                                                    '--score': `${sub.categoryScores[cat] || 0}%`
                                                } as React.CSSProperties}
                                            >
                                                {sub.categoryScores[cat] || 0}
                                            </div>
                                        </td>
                                    ))}
                                    <td>
                                        <Link href={`/admin/submissions/${sub.id}`} className={styles.viewBtn}>
                                            <Eye size={16} /> View
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
