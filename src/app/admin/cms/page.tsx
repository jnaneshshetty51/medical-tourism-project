'use client';

import { useState, useEffect } from 'react';
import StatCard from '@/components/dashboard/StatCard';
import Link from 'next/link';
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
                <div className={styles.header}>
                    <h1>Content Management</h1>
                    <p>Manage treatments, destinations, hospitals, and blog content</p>
                </div>

                {loading ? (
                    <div className={styles.loading}>Loading...</div>
                ) : (
                    <>
                        <div className={styles.stats}>
                            <StatCard
                                title="Treatments"
                                value={stats.treatments}
                                icon="💊"
                            />
                            <StatCard
                                title="Destinations"
                                value={stats.destinations}
                                icon="🌍"
                            />
                            <StatCard
                                title="Hospitals"
                                value={stats.hospitals}
                                icon="🏥"
                            />
                            <StatCard
                                title="Blog Posts"
                                value={stats.blogPosts}
                                icon="📝"
                            />
                        </div>

                        <div className={styles.sections}>
                            <Link href="/admin/cms/treatments" className={styles.section}>
                                <div className={styles.sectionIcon}>💊</div>
                                <div className={styles.sectionContent}>
                                    <h3>Treatments</h3>
                                    <p>Manage medical procedures and treatments</p>
                                    <span className={styles.count}>{stats.treatments} items</span>
                                </div>
                                <div className={styles.arrow}>→</div>
                            </Link>

                            <Link href="/admin/cms/destinations" className={styles.section}>
                                <div className={styles.sectionIcon}>🌍</div>
                                <div className={styles.sectionContent}>
                                    <h3>Destinations</h3>
                                    <p>Manage cities and locations</p>
                                    <span className={styles.count}>{stats.destinations} items</span>
                                </div>
                                <div className={styles.arrow}>→</div>
                            </Link>

                            <Link href="/admin/cms/hospitals" className={styles.section}>
                                <div className={styles.sectionIcon}>🏥</div>
                                <div className={styles.sectionContent}>
                                    <h3>Hospitals</h3>
                                    <p>Manage healthcare facilities</p>
                                    <span className={styles.count}>{stats.hospitals} items</span>
                                </div>
                                <div className={styles.arrow}>→</div>
                            </Link>

                            <Link href="/admin/cms/blog" className={styles.section}>
                                <div className={styles.sectionIcon}>📝</div>
                                <div className={styles.sectionContent}>
                                    <h3>Blog Posts</h3>
                                    <p>Manage articles and content</p>
                                    <span className={styles.count}>{stats.blogPosts} items</span>
                                </div>
                                <div className={styles.arrow}>→</div>
                            </Link>
                        </div>
                    </>
                )}
            </div>
    );
}
