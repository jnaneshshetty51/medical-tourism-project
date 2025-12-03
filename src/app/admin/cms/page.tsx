'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, MapPin, Building2, BookOpen, ArrowRight, AlertCircle } from 'lucide-react';
import styles from './cms.module.css';

export default function CMSPage() {
    const [stats, setStats] = useState({
        treatments: 0,
        destinations: 0,
        hospitals: 0,
        blogPosts: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [treatmentsRes, destinationsRes, hospitalsRes, blogRes] = await Promise.all([
                fetch('/api/admin/cms/treatments'),
                fetch('/api/admin/cms/destinations'),
                fetch('/api/admin/cms/hospitals'),
                fetch('/api/admin/cms/blog'),
            ]);

            const [treatmentsData, destinationsData, hospitalsData, blogData] = await Promise.all([
                treatmentsRes.json(),
                destinationsRes.json(),
                hospitalsRes.json(),
                blogRes.json(),
            ]);

            setStats({
                treatments: treatmentsData.treatments?.length || 0,
                destinations: destinationsData.destinations?.length || 0,
                hospitals: hospitalsData.hospitals?.length || 0,
                blogPosts: blogData.posts?.length || 0,
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <FileText className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>Content Management</h1>
                            <p className={styles.headerSubtitle}>Manage treatments, destinations, hospitals, and blog content</p>
                        </div>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className={styles.loadingState}>
                    <div className={styles.loadingSpinner}></div>
                    <p>Loading content statistics...</p>
                </div>
            ) : (
                <>
                    {/* Stats Cards */}
                    <div className={styles.stats}>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: 'rgba(17, 118, 110, 0.1)' }}>
                                <FileText className={styles.statIconSvg} style={{ color: 'var(--premium-primary)' }} />
                            </div>
                            <div className={styles.statContent}>
                                <p className={styles.statLabel}>Treatments</p>
                                <h3 className={styles.statValue}>{stats.treatments}</h3>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                                <MapPin className={styles.statIconSvg} style={{ color: '#3b82f6' }} />
                            </div>
                            <div className={styles.statContent}>
                                <p className={styles.statLabel}>Destinations</p>
                                <h3 className={styles.statValue}>{stats.destinations}</h3>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                                <Building2 className={styles.statIconSvg} style={{ color: '#10b981' }} />
                            </div>
                            <div className={styles.statContent}>
                                <p className={styles.statLabel}>Hospitals</p>
                                <h3 className={styles.statValue}>{stats.hospitals}</h3>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                                <BookOpen className={styles.statIconSvg} style={{ color: '#f59e0b' }} />
                            </div>
                            <div className={styles.statContent}>
                                <p className={styles.statLabel}>Blog Posts</p>
                                <h3 className={styles.statValue}>{stats.blogPosts}</h3>
                            </div>
                        </div>
                    </div>

                    {/* Content Sections */}
                    <div className={styles.sections}>
                        <Link href="/admin/cms/treatments" className={styles.section}>
                            <div className={styles.sectionIconWrapper} style={{ background: 'rgba(17, 118, 110, 0.1)' }}>
                                <FileText className={styles.sectionIcon} style={{ color: 'var(--premium-primary)' }} />
                            </div>
                            <div className={styles.sectionContent}>
                                <h3 className={styles.sectionTitle}>Treatments</h3>
                                <p className={styles.sectionDescription}>Manage medical procedures and treatments</p>
                                <span className={styles.count}>{stats.treatments} items</span>
                            </div>
                            <div className={styles.arrow}>
                                <ArrowRight className={styles.arrowIcon} />
                            </div>
                        </Link>

                        <Link href="/admin/cms/destinations" className={styles.section}>
                            <div className={styles.sectionIconWrapper} style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                                <MapPin className={styles.sectionIcon} style={{ color: '#3b82f6' }} />
                            </div>
                            <div className={styles.sectionContent}>
                                <h3 className={styles.sectionTitle}>Destinations</h3>
                                <p className={styles.sectionDescription}>Manage cities and locations</p>
                                <span className={styles.count}>{stats.destinations} items</span>
                            </div>
                            <div className={styles.arrow}>
                                <ArrowRight className={styles.arrowIcon} />
                            </div>
                        </Link>

                        <Link href="/admin/cms/hospitals" className={styles.section}>
                            <div className={styles.sectionIconWrapper} style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                                <Building2 className={styles.sectionIcon} style={{ color: '#10b981' }} />
                            </div>
                            <div className={styles.sectionContent}>
                                <h3 className={styles.sectionTitle}>Hospitals</h3>
                                <p className={styles.sectionDescription}>Manage healthcare facilities</p>
                                <span className={styles.count}>{stats.hospitals} items</span>
                            </div>
                            <div className={styles.arrow}>
                                <ArrowRight className={styles.arrowIcon} />
                            </div>
                        </Link>

                        <Link href="/admin/cms/blog" className={styles.section}>
                            <div className={styles.sectionIconWrapper} style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                                <BookOpen className={styles.sectionIcon} style={{ color: '#f59e0b' }} />
                            </div>
                            <div className={styles.sectionContent}>
                                <h3 className={styles.sectionTitle}>Blog Posts</h3>
                                <p className={styles.sectionDescription}>Manage articles and content</p>
                                <span className={styles.count}>{stats.blogPosts} items</span>
                            </div>
                            <div className={styles.arrow}>
                                <ArrowRight className={styles.arrowIcon} />
                            </div>
                        </Link>
                    </div>
                </>
            )}
        </div>
    );
}
