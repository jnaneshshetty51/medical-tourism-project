'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import styles from './HospitalLayout.module.css';

interface NavLink {
    href: string;
    label: string;
    icon?: string;
}

interface HospitalLayoutProps {
    children: React.ReactNode;
    navLinks: NavLink[];
    title?: string;
    subtitle?: string;
}

export default function HospitalLayout({ children, navLinks, title, subtitle }: HospitalLayoutProps) {
    const pathname = usePathname();
    const { data: session } = useSession();

    return (
        <div className={styles.layout}>
            <aside className={styles.sidebar}>
                <div className={styles.brand}>
                    <Link href="/" className={styles.brandLink}>
                        AstraVeda Global Care
                    </Link>
                    <p className={styles.brandTagline}>Hospital Workspace</p>
                </div>
                <nav className={styles.nav}>
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`${styles.navLink} ${isActive ? styles.active : ''}`}
                            >
                                {link.icon && <span className={styles.navIcon}>{link.icon}</span>}
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>
            </aside>
            <div className={styles.contentArea}>
                <header className={styles.header}>
                    <div>
                        <p className={styles.headerEyebrow}>Hospital Partner</p>
                        <h1 className={styles.headerTitle}>{title || 'Dashboard'}</h1>
                        {subtitle && <p className={styles.headerSubtitle}>{subtitle}</p>}
                    </div>
                    <div className={styles.userMeta}>
                        <div>
                            <p className={styles.userName}>{session?.user?.name || session?.user?.email}</p>
                            <p className={styles.userRole}>Hospital Coordinator</p>
                        </div>
                        <button onClick={() => signOut({ callbackUrl: '/' })} className={styles.logoutButton}>
                            Logout
                        </button>
                    </div>
                </header>
                <main className={styles.main}>{children}</main>
            </div>
        </div>
    );
}

