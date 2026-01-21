"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Edit, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import styles from './page.module.css';

type QuestionOption = {
    label: string;
    value: string;
    weights: Record<string, number>;
};

type Question = {
    id: string;
    category: string;
    text: string;
    options: QuestionOption[];
    order: number;
    active: boolean;
};

export default function QuestionsPage() {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        const res = await fetch('/api/admin/questions');
        const data = await res.json();
        setQuestions(data);
        setLoading(false);
    };

    const handleToggleActive = async (id: string, currentActive: boolean) => {
        await fetch(`/api/admin/questions/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ active: !currentActive }),
        });
        fetchQuestions();
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this question?')) return;
        await fetch(`/api/admin/questions/${id}`, { method: 'DELETE' });
        fetchQuestions();
    };

    if (loading) return <div className={styles.loading}>Loading...</div>;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Questions</h1>
                <Link href="/admin/questions/new" className={styles.addBtn}>
                    <Plus size={18} /> Add Question
                </Link>
            </div>

            {questions.length === 0 ? (
                <div className={styles.empty}>
                    <p>No questions yet. Create your first question to get started.</p>
                </div>
            ) : (
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Category</th>
                            <th>Question</th>
                            <th>Options</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {questions.map((q, idx) => (
                            <tr key={q.id} className={!q.active ? styles.inactive : ''}>
                                <td>{idx + 1}</td>
                                <td><span className={styles.category}>{q.category}</span></td>
                                <td className={styles.questionText}>{q.text}</td>
                                <td>{q.options.length} options</td>
                                <td>
                                    <button
                                        className={styles.toggleBtn}
                                        onClick={() => handleToggleActive(q.id, q.active)}
                                        title={q.active ? 'Deactivate' : 'Activate'}
                                    >
                                        {q.active ? <ToggleRight className={styles.activeIcon} /> : <ToggleLeft />}
                                    </button>
                                </td>
                                <td className={styles.actions}>
                                    <Link href={`/admin/questions/${q.id}`} className={styles.editBtn}>
                                        <Edit size={16} />
                                    </Link>
                                    <button onClick={() => handleDelete(q.id)} className={styles.deleteBtn}>
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
