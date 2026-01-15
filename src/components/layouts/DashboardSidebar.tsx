'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    ChevronLeft,
    ChevronRight,
    X,
    LogOut
} from 'lucide-react';
import { signOut } from 'next-auth/react';
import styles from './DashboardSidebar.module.css';

export interface NavItem {
    id: string;
    label: string;
    href: string;
    icon: ReactNode;
    badge?: number;
}

import { ReactNode } from 'react';

interface DashboardSidebarProps {
    navItems: NavItem[];
    role: 'admin' | 'hospital' | 'patient' | 'doctor';
    collapsed: boolean;
    mobileOpen: boolean;
    onToggle: () => void;
    onMobileClose: () => void;
    currentPath: string;
}

const roleLabels = {
    admin: 'Admin Portal',
    hospital: 'Hospital Portal',
    patient: 'Patient Portal',
    doctor: 'Doctor Portal',
};

const roleColors = {
    admin: 'var(--accent-admin)',
    hospital: 'var(--accent-hospital)',
    patient: 'var(--accent-patient)',
    doctor: 'var(--accent-doctor)',
};

export default function DashboardSidebar({
    navItems,
    role,
    collapsed,
    mobileOpen,
    onToggle,
    onMobileClose,
    currentPath,
}: DashboardSidebarProps) {
    const router = useRouter();

    const handleLogout = async () => {
        await signOut({ callbackUrl: '/login' });
    };

    const isActive = (href: string) => {
        if (href === `/${role}` || href === `/${role}/dashboard`) {
            return currentPath === href || currentPath === `/${role}` || currentPath === `/${role}/dashboard`;
        }
        return currentPath.startsWith(href);
    };

    return (
        <aside
            className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''} ${mobileOpen ? styles.mobileOpen : ''}`}
            style={{ '--role-color': roleColors[role] } as React.CSSProperties}
        >
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.logo}>
                    <span className={styles.logoIcon}>🏥</span>
                    {!collapsed && <span className={styles.logoText}>Astraveda</span>}
                </div>
                <button className={styles.mobileClose} onClick={onMobileClose}>
                    <X size={20} />
                </button>
            </div>

            {/* Role Label */}
            {!collapsed && (
                <div className={styles.roleLabel}>
                    {roleLabels[role]}
                </div>
            )}

            {/* Navigation */}
            <nav className={styles.nav}>
                {navItems.map((item) => (
                    <Link
                        key={item.id}
                        href={item.href}
                        className={`${styles.navItem} ${isActive(item.href) ? styles.navItemActive : ''}`}
                        onClick={onMobileClose}
                    >
                        <span className={styles.navIcon}>{item.icon}</span>
                        {!collapsed && (
                            <>
                                <span className={styles.navLabel}>{item.label}</span>
                                {item.badge !== undefined && item.badge > 0 && (
                                    <span className={styles.navBadge}>{item.badge}</span>
                                )}
                            </>
                        )}
                    </Link>
                ))}
            </nav>

            {/* Footer */}
            <div className={styles.footer}>
                <button className={styles.logoutBtn} onClick={handleLogout}>
                    <LogOut size={18} />
                    {!collapsed && <span>Logout</span>}
                </button>

                <button className={styles.toggleBtn} onClick={onToggle}>
                    {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                </button>
            </div>
        </aside>
    );
}
