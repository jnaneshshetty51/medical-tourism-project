'use client';

import { ReactNode, useState } from 'react';
import { usePathname } from 'next/navigation';
import DashboardSidebar, { NavItem } from './DashboardSidebar';
import DashboardHeader from './DashboardHeader';
import styles from './DashboardLayout.module.css';

interface DashboardLayoutProps {
    children: ReactNode;
    role: 'admin' | 'hospital' | 'patient' | 'doctor';
    navItems: NavItem[];
    title?: string;
}

export default function DashboardLayout({
    children,
    role,
    navItems,
    title
}: DashboardLayoutProps) {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const pathname = usePathname();

    const toggleSidebar = () => setSidebarCollapsed(!sidebarCollapsed);
    const toggleMobileSidebar = () => setMobileSidebarOpen(!mobileSidebarOpen);

    return (
        <div className={styles.layout}>
            {/* Mobile Overlay */}
            {mobileSidebarOpen && (
                <div
                    className={styles.overlay}
                    onClick={() => setMobileSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <DashboardSidebar
                navItems={navItems}
                role={role}
                collapsed={sidebarCollapsed}
                mobileOpen={mobileSidebarOpen}
                onToggle={toggleSidebar}
                onMobileClose={() => setMobileSidebarOpen(false)}
                currentPath={pathname}
            />

            {/* Main Content */}
            <div className={`${styles.main} ${sidebarCollapsed ? styles.mainExpanded : ''}`}>
                <DashboardHeader
                    title={title}
                    onMenuClick={toggleMobileSidebar}
                    role={role}
                />
                <div className={styles.content}>
                    {children}
                </div>
            </div>
        </div>
    );
}
