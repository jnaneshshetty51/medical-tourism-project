'use client';

import { Menu, Bell, Search } from 'lucide-react';
import { useSession } from 'next-auth/react';
import styles from './DashboardHeader.module.css';

interface DashboardHeaderProps {
    title?: string;
    onMenuClick: () => void;
    role: 'admin' | 'hospital' | 'patient' | 'doctor';
}

export default function DashboardHeader({
    title,
    onMenuClick,
    role
}: DashboardHeaderProps) {
    const { data: session } = useSession();

    return (
        <header className={styles.header}>
            <div className={styles.left}>
                <button className={styles.menuBtn} onClick={onMenuClick}>
                    <Menu size={20} />
                </button>
                {title && <h1 className={styles.title}>{title}</h1>}
            </div>

            <div className={styles.right}>
                <div className={styles.searchBox}>
                    <Search size={16} className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search..."
                        className={styles.searchInput}
                    />
                </div>

                <button className={styles.iconBtn}>
                    <Bell size={18} />
                    <span className={styles.notifBadge}>3</span>
                </button>

                <div className={styles.profile}>
                    <div className={styles.avatar}>
                        {session?.user?.name?.[0] || 'U'}
                    </div>
                    <div className={styles.profileInfo}>
                        <span className={styles.profileName}>{session?.user?.name || 'User'}</span>
                        <span className={styles.profileRole}>{role}</span>
                    </div>
                </div>
            </div>
        </header>
    );
}
