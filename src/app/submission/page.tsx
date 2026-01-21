"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';
import styles from './page.module.css';

export default function SubmissionPage() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        // Check if answers exist
        const savedAnswers = localStorage.getItem('quiz_answers');
        if (!savedAnswers) {
            router.push('/quiz');
        }
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        const answers = JSON.parse(localStorage.getItem('quiz_answers') || '{}');

        // Store submission data for the thank-you page to process in background
        const submissionData = { name, email, answers };
        localStorage.setItem('pending_submission', JSON.stringify(submissionData));
        localStorage.removeItem('quiz_answers');

        // Redirect immediately to thank-you page
        router.push('/thank-you');
    };

    return (
        <main className={styles.container}>
            <div className={styles.card}>
                <div className={styles.header}>
                    <h1>Analysis Complete</h1>
                    <p>Your behavioral profile is ready to be generated. Please enter your details to receive the comprehensive report.</p>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.inputGroup}>
                        <label htmlFor="name">Full Name</label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            placeholder="e.g. Alex Morgan"
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label htmlFor="email">Work Email</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="name@company.com"
                        />
                    </div>

                    {error && <div className={styles.error}>{error}</div>}

                    <button type="submit" className={styles.submitBtn} disabled={submitting}>
                        {submitting ? <Loader2 className={styles.spinner} /> : 'Generate Report & Submit'}
                        {!submitting && <ArrowRight size={18} />}
                    </button>
                </form>
            </div>
        </main>
    );
}
