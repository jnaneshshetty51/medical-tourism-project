'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import styles from './HospitalDashboardLayout.module.css';

interface NavLink {
  href: string;
  label: string;
  icon?: string;
}

interface HospitalDashboardLayoutProps {
  children: React.ReactNode;
  navLinks: NavLink[];
  title?: string;
}

export default function HospitalDashboardLayout({
  children,
  navLinks
}: HospitalDashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const isActive = (href: string) => {
    if (href === '/hospital/dashboard') {
      return pathname === href;
    }
    return pathname?.startsWith(href);
  };

  return (
    <div className={styles.dashboardContainer}>
      {/* Sidebar */}
      <aside
        className={`${styles.sidebar} ${sidebarOpen ? styles.open : styles.closed} ${mobileMenuOpen ? styles.mobileOpen : ''
          }`}
      >
        {/* Logo/Brand */}
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>🏥</span>
            {sidebarOpen && <span className={styles.logoText}>MediTourism</span>}
          </div>
          {sidebarOpen && (
            <button className={styles.closeButton} onClick={toggleSidebar}>
              ◀
            </button>
          )}
          {!sidebarOpen && (
            <button className={styles.openButton} onClick={toggleSidebar}>
              ▶
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className={styles.nav}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`${styles.navLink} ${isActive(link.href) ? styles.active : ''
                }`}
              onClick={() => setMobileMenuOpen(false)}
              title={!sidebarOpen ? link.label : undefined}
            >
              {link.icon && <span className={styles.navIcon}>{link.icon}</span>}
              {sidebarOpen && <span className={styles.navLabel}>{link.label}</span>}
            </Link>
          ))}
        </nav>

        {/* Sidebar Footer */}
        {sidebarOpen && (
          <div className={styles.sidebarFooter}>
            <div className={styles.userInfo}>
              <div className={styles.userAvatar}>
                {session?.user?.name?.[0] || 'H'}
              </div>
              <div className={styles.userDetails}>
                <div className={styles.userName}>{session?.user?.name || 'Hospital Admin'}</div>
                <div className={styles.userRole}>Administrator</div>
              </div>
            </div>
            <button className={styles.logoutButton} onClick={() => signOut({ callbackUrl: '/' })}>
              <span>🚪</span>
              <span>Logout</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className={styles.mainContent}>
        {/* Top Header */}
        <header className={styles.topHeader}>
          <button className={styles.mobileMenuButton} onClick={toggleMobileMenu}>
            ☰
          </button>
          <div className={styles.headerTitle}>Hospital Management Dashboard</div>
          <div className={styles.headerActions}>
            <button className={styles.headerButton}>
              <span>🔔</span>
              <span className={styles.badge}>5</span>
            </button>
            <button className={styles.headerButton}>
              <span>👤</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className={styles.pageContent}>{children}</main>
      </div>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div className={styles.mobileOverlay} onClick={() => setMobileMenuOpen(false)} />
      )}
    </div>
  );
}

