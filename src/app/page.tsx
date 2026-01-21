import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import styles from './page.module.css';

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.hero}>
        <div className={styles.badge}>
            <Sparkles size={16} />
            <span>AI-Powered Soft Skills Assessment</span>
        </div>
        
        <h1 className={styles.title}>
          Discover Your <span className="gradient-text">Leadership DNA</span>
        </h1>
        
        <p className={styles.description}>
          Unlock insights into your work style, emotional intelligence, and team dynamics. 
          A 5-minute assessment to elevate your career potential.
        </p>
        
        <Link href="/quiz" className={styles.cta}>
          Start Assessment <ArrowRight className={styles.icon} />
        </Link>
        
        <div className={styles.features}>
            <div className={styles.feature}>
                <h3>10 Questions</h3>
                <p>Scientifically backed scenario analysis</p>
            </div>
             <div className={styles.feature}>
                <h3>AI Analysis</h3>
                <p>Deep behavioral profiling</p>
            </div>
             <div className={styles.feature}>
                <h3>Instant Report</h3>
                <p>Actionable growth insights</p>
            </div>
        </div>
      </div>
    </main>
  );
}
