'use client';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import styles from './Header.module.css';

interface HeaderProps {
    title: string;
    subtitle?: string;
    backHref: string;
}

export default function Header({ title, subtitle, backHref }: HeaderProps) {
    return (
        <div className={styles.header}>
            <Link href={backHref} className={styles.backButton}>
                <ArrowLeft className={styles.backIcon} />
            </Link>
            <div className={styles.titleWrapper}>
                <h1 className={styles.title}>{title}</h1>
                {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            </div>
        </div>
    );
}
