"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CheckCircle, Loader2, FileText, PlayCircle } from 'lucide-react';
import styles from './page.module.css';

type SubmissionState = 'processing' | 'success' | 'error';

export default function ThankYouPage() {
    const [state, setState] = useState<SubmissionState>('processing');
    const [reportId, setReportId] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        processSubmission();
    }, []);

    const processSubmission = async () => {
        const pendingData = localStorage.getItem('pending_submission');

        if (!pendingData) {
            // No pending submission - might be a direct visit or already processed
            const lastReportId = localStorage.getItem('last_report_id');
            if (lastReportId) {
                setReportId(lastReportId);
                setState('success');
            } else {
                setState('success'); // Just show thank you without report link
            }
            return;
        }

        try {
            const { name, email, answers } = JSON.parse(pendingData);

            const res = await fetch('/api/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, answers }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Something went wrong');
            }

            const data = await res.json();

            // Clear pending and store report ID
            localStorage.removeItem('pending_submission');
            localStorage.setItem('last_report_id', data.reportId);

            setReportId(data.reportId);
            setState('success');
        } catch (err: any) {
            setErrorMessage(err.message);
            setState('error');
        }
    };

    if (state === 'processing') {
        return (
            <main className={styles.container}>
                <div className={styles.loadingCard}>
                    <Loader2 size={48} className={styles.spinner} />
                    <h1 className={styles.loadingTitle}>A preparar o seu relatório...</h1>
                    <p className={styles.loadingText}>
                        Estamos a analisar as suas respostas e a gerar o seu perfil personalizado.
                        <br />
                        Isto pode demorar alguns segundos.
                    </p>
                </div>
            </main>
        );
    }

    if (state === 'error') {
        return (
            <main className={styles.container}>
                <div className={styles.errorCard}>
                    <h1>Erro ao processar</h1>
                    <p>{errorMessage}</p>
                    <Link href="/submission" className={styles.retryBtn}>
                        Tentar novamente
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className={styles.container}>
            <div className={styles.hero}>
                <CheckCircle size={64} className={styles.icon} />
                <h1 className={styles.title}>Assessment Submitted!</h1>
                <p className={styles.subtitle}>
                    O seu perfil comportamental foi gerado com sucesso.
                    <br />
                    Receberá um email com o link de acesso em breve.
                </p>

                {reportId && (
                    <Link href={`/report/${reportId}`} className={styles.viewReportBtn}>
                        <FileText size={18} />
                        Ver Relatório Agora
                    </Link>
                )}
            </div>

            <section className={styles.cultureSection}>
                <div className={styles.content}>
                    <h2>Sobre a Nossa Cultura</h2>
                    <p>
                        Na ISCTE Junior Consulting, acreditamos que a excelência nasce da intersecção
                        entre a ambição jovem e o profissionalismo sénior.
                        A nossa equipa é construída sobre transparência, inovação e crescimento contínuo.
                    </p>
                </div>

                <div className={styles.videoPlaceholder}>
                    <PlayCircle size={48} />
                    <span>Ver a Nossa História</span>
                </div>
            </section>

            <Link href="/" className={styles.homeLink}>Voltar ao Início</Link>
        </main>
    );
}
