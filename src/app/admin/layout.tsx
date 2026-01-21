"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './layout.module.css';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    return (
        <div className={styles.container}>
            <aside className={styles.sidebar}>
                <h2 className={styles.logo}>IJC Admin</h2>
                <nav className={styles.nav}>
                    <Link
                        href="/admin/questions"
                        className={`${styles.navLink} ${pathname.startsWith('/admin/questions') ? styles.active : ''}`}
                    >
                        Questions
                    </Link>
                    <Link
                        href="/admin/submissions"
                        className={`${styles.navLink} ${pathname.startsWith('/admin/submissions') ? styles.active : ''}`}
                    >
                        Submissions
                    </Link>
                </nav>
                <div className={styles.divider} />
                <Link href="/" className={styles.backLink}>← Back to App</Link>
            </aside>
            <main className={styles.main}>
                {children}
            </main>
        </div>
    );
}
