'use client';

import styles from './Skeleton.module.css';

interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  width?: string | number;
  height?: string | number;
  className?: string;
  animation?: 'pulse' | 'wave' | 'none';
}

export function Skeleton({ 
  variant = 'text', 
  width, 
  height, 
  className = '',
  animation = 'wave'
}: SkeletonProps) {
  const style: React.CSSProperties = {
    width: width || '100%',
    height: height || (variant === 'text' ? '1em' : '100%'),
  };

  return (
    <div 
      className={`${styles.skeleton} ${styles[variant]} ${styles[animation]} ${className}`}
      style={style}
      aria-busy="true"
      aria-live="polite"
    />
  );
}

// Pre-built skeleton components for common use cases

export function SkeletonCard() {
  return (
    <div className={styles.skeletonCard}>
      <Skeleton variant="rectangular" height={200} className={styles.cardImage} />
      <div className={styles.cardContent}>
        <Skeleton variant="text" width="60%" height={24} />
        <Skeleton variant="text" width="80%" height={16} />
        <Skeleton variant="text" width="40%" height={16} />
        <div className={styles.cardFooter}>
          <Skeleton variant="rounded" width={100} height={32} />
          <Skeleton variant="circular" width={40} height={40} />
        </div>
      </div>
    </div>
  );
}

export function SkeletonList({ count = 5 }: { count?: number }) {
  return (
    <div className={styles.skeletonList}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={styles.listItem}>
          <Skeleton variant="circular" width={48} height={48} />
          <div className={styles.listContent}>
            <Skeleton variant="text" width="70%" height={20} />
            <Skeleton variant="text" width="50%" height={16} />
          </div>
          <Skeleton variant="rectangular" width={80} height={32} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className={styles.skeletonTable}>
      <div className={styles.tableHeader}>
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} variant="text" height={20} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className={styles.tableRow}>
          {Array.from({ length: cols }).map((_, colIndex) => (
            <Skeleton key={colIndex} variant="text" height={16} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonProfile() {
  return (
    <div className={styles.skeletonProfile}>
      <Skeleton variant="circular" width={80} height={80} className={styles.profileAvatar} />
      <div className={styles.profileInfo}>
        <Skeleton variant="text" width="60%" height={24} />
        <Skeleton variant="text" width="40%" height={16} />
        <Skeleton variant="text" width="80%" height={16} />
      </div>
    </div>
  );
}

export function SkeletonForm() {
  return (
    <div className={styles.skeletonForm}>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className={styles.formField}>
          <Skeleton variant="text" width="30%" height={16} />
          <Skeleton variant="rounded" width="100%" height={40} />
        </div>
      ))}
      <Skeleton variant="rounded" width={150} height={44} className={styles.formButton} />
    </div>
  );
}

export function SkeletonStats() {
  return (
    <div className={styles.skeletonStats}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className={styles.statCard}>
          <Skeleton variant="circular" width={48} height={48} />
          <div className={styles.statContent}>
            <Skeleton variant="text" width="60%" height={20} />
            <Skeleton variant="text" width="40%" height={32} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonTreatment() {
  return (
    <div className={styles.skeletonTreatment}>
      <div className={styles.treatmentHeader}>
        <Skeleton variant="rectangular" height={250} />
      </div>
      <div className={styles.treatmentBody}>
        <Skeleton variant="text" width="80%" height={32} />
        <Skeleton variant="text" width="60%" height={20} />
        <div className={styles.treatmentMeta}>
          <Skeleton variant="rounded" width={100} height={28} />
          <Skeleton variant="rounded" width={100} height={28} />
          <Skeleton variant="rounded" width={100} height={28} />
        </div>
        <Skeleton variant="text" width="100%" height={16} />
        <Skeleton variant="text" width="100%" height={16} />
        <Skeleton variant="text" width="90%" height={16} />
        <Skeleton variant="rounded" width={200} height={44} className={styles.treatmentButton} />
      </div>
    </div>
  );
}

