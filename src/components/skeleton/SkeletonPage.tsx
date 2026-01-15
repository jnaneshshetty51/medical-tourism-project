'use client';

import { Skeleton, SkeletonCard, SkeletonList, SkeletonTable, SkeletonProfile, SkeletonStats, SkeletonForm } from './Skeleton';
import styles from './SkeletonPage.module.css';

interface SkeletonPageProps {
  type?: 'dashboard' | 'list' | 'detail' | 'form' | 'table' | 'profile';
}

export default function SkeletonPage({ type = 'dashboard' }: SkeletonPageProps) {
  switch (type) {
    case 'dashboard':
      return <DashboardSkeleton />;
    case 'list':
      return <ListSkeleton />;
    case 'detail':
      return <DetailSkeleton />;
    case 'form':
      return <FormSkeleton />;
    case 'table':
      return <TableSkeleton />;
    case 'profile':
      return <ProfileSkeleton />;
    default:
      return <DashboardSkeleton />;
  }
}

function DashboardSkeleton() {
  return (
    <div className={styles.dashboard}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <Skeleton variant="text" width="40%" height={32} />
        <Skeleton variant="text" width="60%" height={20} />
      </div>

      {/* Stats */}
      <SkeletonStats />

      {/* Content Grid */}
      <div className={styles.contentGrid}>
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className={styles.listPage}>
      <div className={styles.pageHeader}>
        <Skeleton variant="text" width="30%" height={32} />
        <div className={styles.headerActions}>
          <Skeleton variant="rounded" width={120} height={40} />
          <Skeleton variant="rounded" width={120} height={40} />
        </div>
      </div>
      <SkeletonList count={8} />
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className={styles.detailPage}>
      <Skeleton variant="rectangular" width="100%" height={400} className={styles.heroImage} />
      <div className={styles.detailContent}>
        <Skeleton variant="text" width="70%" height={40} />
        <Skeleton variant="text" width="50%" height={20} />
        <div className={styles.detailMeta}>
          <Skeleton variant="rounded" width={100} height={32} />
          <Skeleton variant="rounded" width={100} height={32} />
          <Skeleton variant="rounded" width={100} height={32} />
        </div>
        <Skeleton variant="text" width="100%" height={16} />
        <Skeleton variant="text" width="100%" height={16} />
        <Skeleton variant="text" width="100%" height={16} />
        <Skeleton variant="text" width="90%" height={16} />
        <Skeleton variant="text" width="95%" height={16} />
      </div>
    </div>
  );
}

function FormSkeleton() {
  return (
    <div className={styles.formPage}>
      <div className={styles.pageHeader}>
        <Skeleton variant="text" width="40%" height={32} />
        <Skeleton variant="text" width="60%" height={20} />
      </div>
      <SkeletonForm />
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className={styles.tablePage}>
      <div className={styles.pageHeader}>
        <Skeleton variant="text" width="30%" height={32} />
        <Skeleton variant="rounded" width={200} height={40} />
      </div>
      <SkeletonTable rows={10} cols={5} />
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className={styles.profilePage}>
      <SkeletonProfile />
      <div className={styles.profileSections}>
        <div className={styles.profileSection}>
          <Skeleton variant="text" width="40%" height={24} />
          <SkeletonForm />
        </div>
        <div className={styles.profileSection}>
          <Skeleton variant="text" width="40%" height={24} />
          <SkeletonList count={4} />
        </div>
      </div>
    </div>
  );
}

