'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { hospitalNavLinks } from '@/lib/hospitalNav';
import styles from './HospitalDashboardLayout.module.css';

export default function HospitalDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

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
        className={`${styles.sidebar} ${sidebarOpen ? styles.open : styles.closed} ${
          mobileMenuOpen ? styles.mobileOpen : ''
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
          {/* Dashboard Link */}
          <Link
            href="/hospital/dashboard"
            className={`${styles.navLink} ${
              isActive('/hospital/dashboard') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📊</span>
            {sidebarOpen && <span className={styles.navLabel}>Dashboard</span>}
          </Link>

          {/* Core Management Section */}
          {sidebarOpen && <div className={styles.sectionTitle}>Core Management</div>}
          <Link
            href="/hospital/notifications"
            className={`${styles.navLink} ${
              isActive('/hospital/notifications') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>🔔</span>
            {sidebarOpen && <span className={styles.navLabel}>Notifications</span>}
          </Link>
          <Link
            href="/hospital/cases"
            className={`${styles.navLink} ${isActive('/hospital/cases') ? styles.active : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📋</span>
            {sidebarOpen && <span className={styles.navLabel}>Cases</span>}
          </Link>
          <Link
            href="/hospital/leads"
            className={`${styles.navLink} ${isActive('/hospital/leads') ? styles.active : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>🎯</span>
            {sidebarOpen && <span className={styles.navLabel}>Leads</span>}
          </Link>

          {/* Quote System Section */}
          {sidebarOpen && <div className={styles.sectionTitle}>Quote System</div>}
          <Link
            href="/hospital/quotes"
            className={`${styles.navLink} ${isActive('/hospital/quotes') ? styles.active : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>💰</span>
            {sidebarOpen && <span className={styles.navLabel}>Quotes</span>}
          </Link>
          <Link
            href="/hospital/quotes/templates"
            className={`${styles.navLink} ${
              isActive('/hospital/quotes/templates') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📝</span>
            {sidebarOpen && <span className={styles.navLabel}>Quote Templates</span>}
          </Link>
          <Link
            href="/hospital/quotes/compare"
            className={`${styles.navLink} ${
              isActive('/hospital/quotes/compare') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>⚖️</span>
            {sidebarOpen && <span className={styles.navLabel}>Comparative Quotes</span>}
          </Link>

          {/* Scheduling & Capacity */}
          {sidebarOpen && <div className={styles.sectionTitle}>Scheduling</div>}
          <Link
            href="/hospital/calendar"
            className={`${styles.navLink} ${
              isActive('/hospital/calendar') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📅</span>
            {sidebarOpen && <span className={styles.navLabel}>Calendar</span>}
          </Link>
          <Link
            href="/hospital/capacity"
            className={`${styles.navLink} ${
              isActive('/hospital/capacity') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📊</span>
            {sidebarOpen && <span className={styles.navLabel}>Capacity Planning</span>}
          </Link>

          {/* Finance */}
          {sidebarOpen && <div className={styles.sectionTitle}>Finance</div>}
          <Link
            href="/hospital/pricing"
            className={`${styles.navLink} ${isActive('/hospital/pricing') ? styles.active : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>💱</span>
            {sidebarOpen && <span className={styles.navLabel}>Pricing & Currency</span>}
          </Link>
          <Link
            href="/hospital/finance"
            className={`${styles.navLink} ${isActive('/hospital/finance') ? styles.active : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>💵</span>
            {sidebarOpen && <span className={styles.navLabel}>Finance & Payments</span>}
          </Link>

          {/* Documents */}
          {sidebarOpen && <div className={styles.sectionTitle}>Documents</div>}
          <Link
            href="/hospital/documents"
            className={`${styles.navLink} ${
              isActive('/hospital/documents') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📁</span>
            {sidebarOpen && <span className={styles.navLabel}>Documents</span>}
          </Link>
          <Link
            href="/hospital/documents/templates"
            className={`${styles.navLink} ${
              isActive('/hospital/documents/templates') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📄</span>
            {sidebarOpen && <span className={styles.navLabel}>Doc Templates</span>}
          </Link>
          <Link
            href="/hospital/documents/requests"
            className={`${styles.navLink} ${
              isActive('/hospital/documents/requests') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📋</span>
            {sidebarOpen && <span className={styles.navLabel}>Doc Requests</span>}
          </Link>

          {/* Communication */}
          {sidebarOpen && <div className={styles.sectionTitle}>Communication</div>}
          <Link
            href="/hospital/communication"
            className={`${styles.navLink} ${
              isActive('/hospital/communication') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📡</span>
            {sidebarOpen && <span className={styles.navLabel}>Communication Hub</span>}
          </Link>
          <Link
            href="/hospital/messages"
            className={`${styles.navLink} ${
              isActive('/hospital/messages') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>💬</span>
            {sidebarOpen && <span className={styles.navLabel}>Messages</span>}
          </Link>

          {/* Analytics */}
          {sidebarOpen && <div className={styles.sectionTitle}>Analytics</div>}
          <Link
            href="/hospital/analytics"
            className={`${styles.navLink} ${
              isActive('/hospital/analytics') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📈</span>
            {sidebarOpen && <span className={styles.navLabel}>Analytics</span>}
          </Link>
          <Link
            href="/hospital/intelligence"
            className={`${styles.navLink} ${
              isActive('/hospital/intelligence') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>🔍</span>
            {sidebarOpen && <span className={styles.navLabel}>Competitor Intel</span>}
          </Link>

          {/* Team */}
          {sidebarOpen && <div className={styles.sectionTitle}>Team</div>}
          <Link
            href="/hospital/team"
            className={`${styles.navLink} ${isActive('/hospital/team') ? styles.active : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>👥</span>
            {sidebarOpen && <span className={styles.navLabel}>Team</span>}
          </Link>
          <Link
            href="/hospital/team/collaboration"
            className={`${styles.navLink} ${
              isActive('/hospital/team/collaboration') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>🤝</span>
            {sidebarOpen && <span className={styles.navLabel}>Collaboration</span>}
          </Link>
          <Link
            href="/hospital/team/doctors"
            className={`${styles.navLink} ${
              isActive('/hospital/team/doctors') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>👨‍⚕️</span>
            {sidebarOpen && <span className={styles.navLabel}>Medical Team</span>}
          </Link>

          {/* Patient Experience */}
          {sidebarOpen && <div className={styles.sectionTitle}>Patient Experience</div>}
          <Link
            href="/hospital/journey"
            className={`${styles.navLink} ${isActive('/hospital/journey') ? styles.active : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>🗺️</span>
            {sidebarOpen && <span className={styles.navLabel}>Patient Journey</span>}
          </Link>
          <Link
            href="/hospital/travel"
            className={`${styles.navLink} ${isActive('/hospital/travel') ? styles.active : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>✈️</span>
            {sidebarOpen && <span className={styles.navLabel}>Travel Coordination</span>}
          </Link>
          <Link
            href="/hospital/surveys"
            className={`${styles.navLink} ${isActive('/hospital/surveys') ? styles.active : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📋</span>
            {sidebarOpen && <span className={styles.navLabel}>Patient Surveys</span>}
          </Link>

          {/* Profile */}
          {sidebarOpen && <div className={styles.sectionTitle}>Settings</div>}
          <Link
            href="/hospital/profile"
            className={`${styles.navLink} ${isActive('/hospital/profile') ? styles.active : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>⚙️</span>
            {sidebarOpen && <span className={styles.navLabel}>Profile</span>}
          </Link>
          <Link
            href="/hospital/profile/quality"
            className={`${styles.navLink} ${
              isActive('/hospital/profile/quality') ? styles.active : ''
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>🏆</span>
            {sidebarOpen && <span className={styles.navLabel}>Quality & Certs</span>}
          </Link>
        </nav>

        {/* Sidebar Footer */}
        {sidebarOpen && (
          <div className={styles.sidebarFooter}>
            <div className={styles.userInfo}>
              <div className={styles.userAvatar}>H</div>
              <div className={styles.userDetails}>
                <div className={styles.userName}>Hospital Admin</div>
                <div className={styles.userRole}>Administrator</div>
              </div>
            </div>
            <button className={styles.logoutButton}>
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

