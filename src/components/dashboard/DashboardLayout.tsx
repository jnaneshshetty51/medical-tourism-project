'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import styles from './DashboardLayout.module.css';
import { MessageNotificationBell } from '@/components/patient/MessageNotificationBell';

interface NavLink {
    href: string;
    label: string;
    icon?: string;
}

interface DashboardLayoutProps {
    children: React.ReactNode;
    navLinks: NavLink[];
    title?: string;
}

export default function DashboardLayout({ children, navLinks, title }: DashboardLayoutProps) {
    const pathname = usePathname();
    const { data: session } = useSession();

    return (
        <div className={styles.dashboardLayout}>
            {/* Sidebar */}
            <aside className={styles.sidebar}>
                <div className={styles.sidebarHeader}>
                    <Link href="/" className={styles.sidebarLogo}>
                        astraveda.io
                    </Link>
                </div>

                <nav className={styles.sidebarNav}>
                    <div className={styles.navSection}>
                        {title && <div className={styles.navSectionTitle}>{title}</div>}
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`${styles.navLink} ${pathname === link.href ? styles.active : ''}`}
                            >
                                {link.icon && <span>{link.icon}</span>}
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </nav>
            </aside>

            {/* Main Content */}
            <div className={styles.mainContent}>
                {/* Top Bar */}
                <div className={styles.topBar}>
                    <div className={styles.breadcrumbs}>
                        <Link href="/" className={styles.breadcrumbLink}>Home</Link>
                        <span className={styles.breadcrumbSeparator}>/</span>
                        <span>{title || 'Dashboard'}</span>
                    </div>

                <div className={styles.userMenu}>
                    <MessageNotificationBell />
                        <span className={styles.userName}>
                            {session?.user?.name || session?.user?.email}
                        </span>
                        <button
                            onClick={() => signOut({ callbackUrl: '/' })}
                            className={styles.logoutButton}
                        >
                            Logout
                        </button>
                    </div>
                </div>

                {/* Page Content */}
                <div className={styles.pageContent}>
                    {children}
                </div>
            </div>
        </div>
    );
}
