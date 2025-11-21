'use client';

import { useState, useEffect } from 'react';
import styles from '../treatments/treatments.module.css';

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
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingDestination, setEditingDestination] = useState<Destination | null>(null);

    useEffect(() => {
        fetchDestinations();
    }, [search]);

    const fetchDestinations = async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);

            const res = await fetch(`/api/admin/cms/destinations?${params}`);
            const data = await res.json();
            setDestinations(data.destinations || []);
        } catch (error) {
            console.error('Error fetching destinations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this destination?')) return;

        try {
            const res = await fetch(`/api/admin/cms/destinations/${id}`, {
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

    return (
        <div className={styles.container}>
                <div className={styles.header}>
                    <div>
                        <h1>Destinations</h1>
                        <p>Manage cities and locations</p>
                    </div>
                    <button onClick={() => setShowModal(true)} className={styles.createBtn}>
                        + New Destination
                    </button>
                </div>

                <div className={styles.filters}>
                    <input
                        type="text"
                        placeholder="Search destinations..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className={styles.searchInput}
                    />
                </div>

                {loading ? (
                    <div className={styles.loading}>Loading...</div>
                ) : destinations.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No destinations found</p>
                        <button onClick={() => setShowModal(true)} className={styles.createBtn}>
                            Create First Destination
                        </button>
                    </div>
                ) : (
                    <div className={styles.table}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Slug</th>
                                    <th>Tagline</th>
                                    <th>Hospitals</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {destinations.map((destination) => (
                                    <tr key={destination.id}>
                                        <td className={styles.name}>{destination.name}</td>
                                        <td className={styles.slug}>{destination.slug}</td>
                                        <td className={styles.tagline}>{destination.tagline || '-'}</td>
                                        <td>{destination._count?.hospitals || 0}</td>
                                        <td>{new Date(destination.createdAt).toLocaleDateString()}</td>
                                        <td className={styles.actions}>
                                            <button
                                                onClick={() => {
                                                    setEditingDestination(destination);
                                                    setShowModal(true);
                                                }}
                                                className={styles.editBtn}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(destination.id)}
                                                className={styles.deleteBtn}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {showModal && (
                    <DestinationModal
                        destination={editingDestination}
                        onClose={() => {
                            setShowModal(false);
                            setEditingDestination(null);
                        }}
                        onSave={() => {
                            setShowModal(false);
                            setEditingDestination(null);
                            fetchDestinations();
                        }}
                    />
                )}
            </div>
    );
}

function DestinationModal({
    destination,
    onClose,
    onSave,
}: {
    destination: Destination | null;
    onClose: () => void;
    onSave: () => void;
}) {
    const [formData, setFormData] = useState({
        name: destination?.name || '',
        slug: destination?.slug || '',
        tagline: destination?.tagline || '',
        overview: destination?.overview || '',
        heroImage: destination?.heroImage || '',
    });
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const url = destination
                ? `/api/admin/cms/destinations/${destination.id}`
                : '/api/admin/cms/destinations';
            const method = destination ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                onSave();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to save destination');
            }
        } catch (error) {
            console.error('Error saving destination:', error);
            alert('Failed to save destination');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2>{destination ? 'Edit Destination' : 'New Destination'}</h2>
                    <button onClick={onClose} className={styles.closeBtn}>×</button>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label>Name *</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Slug</label>
                        <input
                            type="text"
                            value={formData.slug}
                            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                            placeholder="Auto-generated from name"
                        />
                        <small>Leave empty to auto-generate from name</small>
                    </div>

                    <div className={styles.formGroup}>
                        <label>Tagline</label>
                        <input
                            type="text"
                            value={formData.tagline}
                            onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Overview</label>
                        <textarea
                            value={formData.overview}
                            onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
                            rows={4}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Hero Image URL</label>
                        <input
                            type="url"
                            value={formData.heroImage}
                            onChange={(e) => setFormData({ ...formData, heroImage: e.target.value })}
                        />
                    </div>

                    <div className={styles.formActions}>
                        <button type="button" onClick={onClose} className={styles.cancelBtn}>
                            Cancel
                        </button>
                        <button type="submit" disabled={saving} className={styles.saveBtn}>
                            {saving ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
