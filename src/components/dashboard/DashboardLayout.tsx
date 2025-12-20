'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { Menu, X } from 'lucide-react';
import styles from './DashboardLayout.module.css';
import { NotificationCenter } from '@/components/notifications/NotificationCenter';
import WhatsAppChatWidget from '@/components/patient/WhatsAppChatWidget';
import HelpButton from '@/components/patient/HelpButton';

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
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Close sidebar when route changes on mobile
    useEffect(() => {
        setSidebarOpen(false);
    }, [pathname]);

    // Close sidebar when clicking overlay
    const handleOverlayClick = () => {
        setSidebarOpen(false);
    };

    return (
        <div className={styles.dashboardLayout}>
            {/* Mobile Menu Toggle */}
            <button
                className={styles.mobileMenuToggle}
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Toggle menu"
            >
                {sidebarOpen ? <X /> : <Menu />}
            </button>

            {/* Mobile Overlay */}
            <div
                className={`${styles.mobileOverlay} ${sidebarOpen ? styles.open : ''}`}
                onClick={handleOverlayClick}
            />

            {/* Sidebar */}
            <aside className={`${styles.sidebar} ${sidebarOpen ? styles.open : ''}`}>
                {!pathname?.startsWith('/hospital') && (
                    <div className={styles.sidebarHeader}>
                        <Link href="/" className={styles.sidebarLogo}>
                            <Image
                                src="/images/logo.png"
                                alt="AstraVeda Global Care"
                                width={160}
                                height={56}
                                className="h-14 w-auto"
                                quality={100}
                                priority
                            />
                        </Link>
                    </div>
                )}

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
                {/* Top Bar - Hidden for hospital routes */}
                {!pathname?.startsWith('/hospital') && (
                    <div className={styles.topBar}>
                        <div className={styles.breadcrumbs}>
                            <Link href="/" className={styles.breadcrumbLink}>Home</Link>
                            <span className={styles.breadcrumbSeparator}>/</span>
                            <span>{title || 'Dashboard'}</span>
                        </div>

                        <div className={styles.userMenu}>
                            <NotificationCenter />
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
                )}

                {/* Page Content */}
                <div className={styles.pageContent}>
                    {children}
                </div>
            </div>

            {/* WhatsApp Chat Widget - Only show in patient portal, but not on messages page (handled there with context) */}
            {pathname?.startsWith('/patient') && !pathname?.startsWith('/patient/messages') && (
                <WhatsAppChatWidget />
            )}

            {/* Help Button - Always available in patient portal */}
            {pathname?.startsWith('/patient') && (
                <HelpButton />
            )}
        </div>
    );
}
