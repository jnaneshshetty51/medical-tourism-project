'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { MapPin, Plus, Search, Edit2, Trash2, Building2, Calendar, AlertCircle, ExternalLink } from 'lucide-react';
import styles from './destinations.module.css';

interface Destination {
    id: string;
    name: string;
    slug: string;
    tagline?: string;
    overview?: string;
    heroImage?: string;
    createdAt: string;
    _count?: {
        hospitals: number;
    };
}

export default function DestinationsPage() {
    const [destinations, setDestinations] = useState<Destination[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchDestinations();
    }, []);

    const fetchDestinations = async () => {
        try {
            const res = await fetch('/api/admin/cms/destinations');
            const data = await res.json();
            setDestinations(data.destinations || []);
        } catch (error) {
            console.error('Error fetching destinations:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteDestination = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) return;
        try {
            const res = await fetch(`/api/admin/destinations/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                fetchDestinations();
            } else {
                alert('Failed to delete destination');
            }
        } catch (error) {
            console.error('Error deleting destination:', error);
            alert('Failed to delete destination');
        }
    };

    // Filter destinations based on search term
    const filteredDestinations = destinations.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.tagline && d.tagline.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <MapPin className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>Destinations</h1>
                            <p className={styles.headerSubtitle}>Manage cities and locations for medical tourism</p>
                        </div>
                    </div>
                    <Link href="/admin/destinations/new" className={styles.createBtn}>
                        <Plus className={styles.btnIcon} />
                        New Destination
                    </Link>
                </div>
            </div>

            {/* Stats Card */}
            <div className={styles.statsCard}>
                <div className={styles.statItem}>
                    <div className={styles.statIcon} style={{ background: 'rgba(17, 118, 110, 0.1)' }}>
                        <MapPin className={styles.statIconSvg} style={{ color: 'var(--premium-primary)' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Destinations</p>
                        <h3 className={styles.statValue}>{destinations.length}</h3>
                    </div>
                </div>
                <div className={styles.statItem}>
                    <div className={styles.statIcon} style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                        <Building2 className={styles.statIconSvg} style={{ color: '#3b82f6' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Hospitals</p>
                        <h3 className={styles.statValue}>
                            {destinations.reduce((sum, d) => sum + (d._count?.hospitals || 0), 0)}
                        </h3>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className={styles.filtersCard}>
                <div className={styles.searchBox}>
                    <Search className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search destinations by name, slug, or tagline..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={styles.searchInput}
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm('')}
                            className={styles.clearSearch}
                            title="Clear search"
                        >
                            ×
                        </button>
                    )}
                </div>
            </div>

            {/* Destinations Table */}
            {loading ? (
                <div className={styles.loadingState}>
                    <div className={styles.loadingSpinner}></div>
                    <p>Loading destinations...</p>
                </div>
            ) : filteredDestinations.length === 0 ? (
                <div className={styles.emptyState}>
                    <MapPin className={styles.emptyIcon} />
                    <h3>No destinations found</h3>
                    <p>
                        {searchTerm
                            ? `No destinations match "${searchTerm}". Try a different search term.`
                            : 'Get started by creating your first destination.'}
                    </p>
                    {!searchTerm && (
                        <Link href="/admin/destinations/new" className={styles.emptyActionBtn}>
                            <Plus className={styles.btnIcon} />
                            Create First Destination
                        </Link>
                    )}
                </div>
            ) : (
                <div className={styles.tableCard}>
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead className={styles.tableHead}>
                                <tr>
                                    <th className={styles.tableHeaderCell}>Destination</th>
                                    <th className={styles.tableHeaderCell}>Slug</th>
                                    <th className={styles.tableHeaderCell}>Tagline</th>
                                    <th className={styles.tableHeaderCell}>Hospitals</th>
                                    <th className={styles.tableHeaderCell}>Created</th>
                                    <th className={styles.tableHeaderCell}>Actions</th>
                                </tr>
                            </thead>
                            <tbody className={styles.tableBody}>
                                {filteredDestinations.map((destination) => (
                                    <tr key={destination.id} className={styles.tableRow}>
                                        <td className={styles.tableCell}>
                                            <div className={styles.destinationCell}>
                                                {destination.heroImage && (
                                                    <img
                                                        src={destination.heroImage}
                                                        alt={destination.name}
                                                        className={styles.destinationImage}
                                                    />
                                                )}
                                                <div className={styles.destinationInfo}>
                                                    <Link
                                                        href={`/admin/destinations/${destination.id}`}
                                                        className={styles.destinationName}
                                                    >
                                                        {destination.name}
                                                    </Link>
                                                    {destination.overview && (
                                                        <p className={styles.destinationOverview}>
                                                            {destination.overview.substring(0, 60)}
                                                            {destination.overview.length > 60 ? '...' : ''}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <code className={styles.slugCode}>{destination.slug}</code>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <span className={styles.taglineText}>
                                                {destination.tagline || (
                                                    <span className={styles.emptyText}>—</span>
                                                )}
                                            </span>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.hospitalsCount}>
                                                <Building2 className={styles.countIcon} />
                                                <span>{destination._count?.hospitals || 0}</span>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.dateCell}>
                                                <Calendar className={styles.dateIcon} />
                                                <span>
                                                    {new Date(destination.createdAt).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </span>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.actionButtons}>
                                                <Link
                                                    href={`/admin/destinations/${destination.id}`}
                                                    className={styles.editBtn}
                                                    title="Edit destination"
                                                >
                                                    <Edit2 className={styles.actionIcon} />
                                                    Edit
                                                </Link>
                                                <button
                                                    onClick={() => deleteDestination(destination.id, destination.name)}
                                                    className={styles.deleteBtn}
                                                    title="Delete destination"
                                                >
                                                    <Trash2 className={styles.actionIcon} />
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
