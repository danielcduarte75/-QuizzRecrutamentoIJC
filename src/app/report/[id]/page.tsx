import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import styles from './page.module.css';
import Link from 'next/link';
import PrintButton from './PrintButton';

type Props = {
    params: Promise<{ id: string }>;
};

export default async function ReportPage({ params }: Props) {
    const { id } = await params;
    const report = db.report.findById(id);

    if (!report) {
        return notFound();
    }

    // Get candidate name if available
    const candidate = db.candidate.findByReportId(id);
    const candidateName = candidate?.name || 'Candidate';
    const preparedDate = new Date().toLocaleDateString('pt-PT', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });

    return (
        <main className={styles.container}>
            <div className={styles.reportCard}>
                {/* Header - Like the reference image */}
                <div className={styles.header}>
                    <h1 className={styles.title}>Candidate Feedback | {candidateName}</h1>
                    <p className={styles.preparedDate}>Prepared on {preparedDate}</p>
                    <PrintButton />
                </div>

                <div className={styles.divider} />

                {/* Intro text */}
                <div className={styles.introSection}>
                    <p className={styles.introText}>
                        This report identifies your Key Strengths for the role corresponding with the assessment you completed.
                        These strengths relate to the attributes that are often found important for success in this role.
                        Your strengths are relative to your other knowledge, skills and abilities, and not an indication of how you compare to other candidates.
                    </p>
                    <p className={styles.disclaimer}>
                        Many factors are considered when evaluating and selecting candidates for a job.
                        The content of this report is not a comprehensive summary of all factors used to evaluate candidates or used to make a selection decision.
                        As such, the contents of this report are provided only as a reference tool for the candidate and should not be interpreted as an indication of a candidate&apos;s progression or likelihood of success in the selection process.
                    </p>
                </div>

                {/* KEY STRENGTHS - Main section like the reference */}
                <div className={styles.strengthsSection}>
                    <h2 className={styles.sectionTitle}>KEY STRENGTHS</h2>

                    <ul className={styles.strengthsList}>
                        {(report.traits || []).filter(t => t.score >= 0).map((trait, idx) => (
                            <li key={idx} className={styles.strengthItem}>
                                <div className={styles.strengthCheck}>✓</div>
                                <div className={styles.strengthContent}>
                                    <h3 className={styles.strengthName}>{trait.category.toUpperCase()}</h3>
                                    <p className={styles.strengthDescription}>{trait.description}</p>
                                </div>
                            </li>
                        ))}

                        {/* Add general strengths from the report */}
                        {(report.strengths || []).map((strength, idx) => (
                            <li key={`s-${idx}`} className={styles.strengthItem}>
                                <div className={styles.strengthCheck}>✓</div>
                                <div className={styles.strengthContent}>
                                    <h3 className={styles.strengthName}>{strength.toUpperCase()}</h3>
                                    <p className={styles.strengthDescription}>
                                        Demonstrates this quality based on assessment responses
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Areas to Explore - Secondary section */}
                {report.areasToExplore && report.areasToExplore.length > 0 && (
                    <div className={styles.areasSection}>
                        <h2 className={styles.sectionTitle}>AREAS FOR CONTINUED GROWTH</h2>
                        <ul className={styles.areasList}>
                            {report.areasToExplore.map((area, idx) => (
                                <li key={idx} className={styles.areaItem}>
                                    <span className={styles.areaArrow}>→</span>
                                    <span>{area}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            <div className={styles.actions}>
                <PrintButton />
                <Link href="/" className={styles.homeLink}>Back to Assessment</Link>
            </div>
        </main>
    );
}
