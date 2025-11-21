'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import styles from './Header.module.css';

export default function Header() {
  const { data: session, status } = useSession();

  return (
    <header className={styles.header}>
      <div className={`container ${styles.navContainer}`}>
        <Link href="/" className={styles.logo}>
          astraveda.io
        </Link>

        <nav className={styles.navLinks}>
          <Link href="/" className={styles.navLink}>Home</Link>
          <Link href="/treatments" className={styles.navLink}>Treatments</Link>
          <Link href="/destinations" className={styles.navLink}>Destinations</Link>
          <Link href="/hospitals" className={styles.navLink}>Hospitals</Link>
          <Link href="/blog" className={styles.navLink}>Blog</Link>
          <Link href="/about" className={styles.navLink}>About</Link>
          <Link href="/contact" className={styles.navLink}>Contact</Link>
        </nav>

        <div className={styles.actions}>
          {status === 'loading' ? (
            <span className={styles.loginLink}>Loading...</span>
          ) : session ? (
            <>
              <span className={styles.loginLink}>
                Welcome, {session.user?.name || session.user?.email}
              </span>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className={styles.loginLink}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" className={styles.loginLink}>
              Patient Login
            </Link>
          )}
          <Link href="/get-treatment-plan" className="btn btn-primary">
            Get a Free Treatment Plan
          </Link>
        </div>
      </div>
    </header>
  );
}
