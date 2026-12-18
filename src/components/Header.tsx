'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useSession, signOut } from 'next-auth/react';
import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import styles from './Header.module.css';

import SmartSearch from '@/components/search/SmartSearch';
import { UserMenu } from '@/components/UserMenu';
import LanguageSelector from '@/components/language/LanguageSelector';

export default function Header() {
  const { data: session, status } = useSession();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActive = (path: string) => {
    if (path === '/') {
      return pathname === '/';
    }
    return pathname?.startsWith(path);
  };

  const getLinkClass = (path: string) => {
    return `${styles.navLink} ${isActive(path) ? 'text-primary font-semibold' : ''}`;
  };

  const getMobileLinkClass = (path: string) => {
    return `${styles.mobileNavLink} ${isActive(path) ? 'text-primary' : ''}`;
  };

  return (
    <header className={styles.header} onKeyDown={event => {
      if (event.key === 'Escape' && isMenuOpen) { setIsMenuOpen(false); menuButton.current?.focus(); }
    }}>
      <div className={`container mx-auto px-4 ${styles.navContainer}`}>
        <Link href="/" className={styles.logo}>
          <Image
            src="/images/logo.png"
            alt="AstraVeda Global Care"
            width={180}
            height={64}
            className="h-16 w-auto"
            priority
          />
        </Link>


        {/* Desktop Navigation */}
        <nav className={`${styles.navLinks} ${styles.desktopNav}`}>
          <Link href="/" aria-current={isActive('/') ? 'page' : undefined} className={getLinkClass('/')}>Home</Link>
          <Link href="/treatments" aria-current={isActive('/treatments') ? 'page' : undefined} className={getLinkClass('/treatments')} data-onboarding="treatments-link">Treatments</Link>
          <Link href="/cost-calculator" aria-current={isActive('/cost-calculator') ? 'page' : undefined} className={getLinkClass('/cost-calculator')} data-onboarding="calculator-link">Calculator</Link>
          <Link href="/destinations" aria-current={isActive('/destinations') ? 'page' : undefined} className={getLinkClass('/destinations')}>Destinations</Link>
          <Link href="/hospitals" aria-current={isActive('/hospitals') ? 'page' : undefined} className={getLinkClass('/hospitals')}>Hospitals</Link>
        </nav>

        <div className={`${styles.actions} ${styles.desktopActions} flex items-center gap-4`}>
          <SmartSearch />
          <LanguageSelector />

          {status === 'loading' ? (
            <div className="h-10 w-20 bg-gray-100 animate-pulse rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-gray-300 border-t-primary rounded-full animate-spin"></div>
            </div>
          ) : session ? (
            <UserMenu />
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm font-medium text-gray-700 hover:text-primary transition-colors whitespace-nowrap"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-dark transition-colors shadow-sm whitespace-nowrap"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className={styles.mobileMenuBtn}
          onClick={toggleMenu}
          ref={menuButton}
          aria-expanded={isMenuOpen} aria-controls="site-menu" aria-label="Toggle menu"
        >
          <span className={`${styles.hamburger} ${isMenuOpen ? styles.open : ''}`}></span>
        </button>

        {/* Mobile Navigation Overlay */}
        <div id="site-menu" inert={!isMenuOpen} className={`${styles.mobileNav} ${isMenuOpen ? styles.mobileNavOpen : ''}`}>
          <nav className={styles.mobileNavLinks}>
            <Link href="/" aria-current={isActive('/') ? 'page' : undefined} className={getMobileLinkClass('/')} onClick={toggleMenu}>Home</Link>
            <Link href="/treatments" aria-current={isActive('/treatments') ? 'page' : undefined} className={getMobileLinkClass('/treatments')} onClick={toggleMenu}>Treatments</Link>
            <Link href="/cost-calculator" aria-current={isActive('/cost-calculator') ? 'page' : undefined} className={getMobileLinkClass('/cost-calculator')} onClick={toggleMenu}>Cost Calculator</Link>
            <Link href="/destinations" aria-current={isActive('/destinations') ? 'page' : undefined} className={getMobileLinkClass('/destinations')} onClick={toggleMenu}>Destinations</Link>
            <Link href="/hospitals" aria-current={isActive('/hospitals') ? 'page' : undefined} className={getMobileLinkClass('/hospitals')} onClick={toggleMenu}>Hospitals</Link>

            <div className={styles.mobileActions}>
              {status === 'loading' ? (
                <div className="flex items-center justify-center p-4">
                  <div className="w-5 h-5 border-2 border-gray-300 border-t-primary rounded-full animate-spin"></div>
                </div>
              ) : session ? (
                <div className="flex flex-col gap-4 p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center text-sky-700 font-bold">
                      {session.user?.name?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{session.user?.name}</p>
                      <p className="text-xs text-gray-500">{session.user?.email}</p>
                    </div>
                  </div>
                  <Link
                    href="/dashboard"
                    className="btn btn-secondary w-full justify-center"
                    onClick={toggleMenu}
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      signOut({ callbackUrl: '/' });
                      toggleMenu();
                    }}
                    className="btn btn-outline w-full justify-center text-red-600 border-red-200 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3 w-full">
                  <Link
                    href="/login"
                    className="btn btn-outline w-full justify-center"
                    onClick={toggleMenu}
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="btn btn-primary w-full justify-center"
                    onClick={toggleMenu}
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
