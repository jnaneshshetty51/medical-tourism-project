'use client';

import { useState, useEffect } from 'react';
import styles from './treatments.module.css';

interface Treatment {
    id: string;
    name: string;
    slug: string;
    tagline?: string;
    overview?: string;
    procedures?: string;
    heroImage?: string;
    createdAt: string;
    _count?: {
        hospitals: number;
        faqs: number;
    };
}

export default function TreatmentsPage() {
    const [treatments, setTreatments] = useState<Treatment[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingTreatment, setEditingTreatment] = useState<Treatment | null>(null);

    useEffect(() => {
        fetchTreatments();
    }, [search]);

    const fetchTreatments = async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);

            const res = await fetch(`/api/admin/cms/treatments?${params}`);
            const data = await res.json();
            setTreatments(data.treatments || []);
        } catch (error) {
            console.error('Error fetching treatments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this treatment?')) return;

        try {
            const res = await fetch(`/api/admin/cms/treatments/${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                fetchTreatments();
            } else {
                alert('Failed to delete treatment');
            }
        } catch (error) {
            console.error('Error deleting treatment:', error);
            alert('Failed to delete treatment');
        }
    };

    const openCreateModal = () => {
        setEditingTreatment(null);
        setShowModal(true);
    };

    const openEditModal = (treatment: Treatment) => {
        setEditingTreatment(treatment);
        setShowModal(true);
    };

    return (
        <div className={styles.container}>
                <div className={styles.header}>
                    <div>
                        <h1>Treatments</h1>
                        <p>Manage medical procedures and treatments</p>
                    </div>
                    <button onClick={openCreateModal} className={styles.createBtn}>
                        + New Treatment
                    </button>
                </div>

                <div className={styles.filters}>
                    <input
                        type="text"
                        placeholder="Search treatments..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className={styles.searchInput}
                    />
                </div>

                {loading ? (
                    <div className={styles.loading}>Loading...</div>
                ) : treatments.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No treatments found</p>
                        <button onClick={openCreateModal} className={styles.createBtn}>
                            Create First Treatment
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
                                    <th>FAQs</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {treatments.map((treatment) => (
                                    <tr key={treatment.id}>
                                        <td className={styles.name}>{treatment.name}</td>
                                        <td className={styles.slug}>{treatment.slug}</td>
                                        <td className={styles.tagline}>{treatment.tagline || '-'}</td>
                                        <td>{treatment._count?.hospitals || 0}</td>
                                        <td>{treatment._count?.faqs || 0}</td>
                                        <td>{new Date(treatment.createdAt).toLocaleDateString()}</td>
                                        <td className={styles.actions}>
                                            <button
                                                onClick={() => openEditModal(treatment)}
                                                className={styles.editBtn}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(treatment.id)}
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
                    <TreatmentModal
                        treatment={editingTreatment}
                        onClose={() => {
                            setShowModal(false);
                            setEditingTreatment(null);
                        }}
                        onSave={() => {
                            setShowModal(false);
                            setEditingTreatment(null);
                            fetchTreatments();
                        }}
                    />
                )}
            </div>
    );
}

function TreatmentModal({
    treatment,
    onClose,
    onSave,
}: {
    treatment: Treatment | null;
    onClose: () => void;
    onSave: () => void;
}) {
    const [formData, setFormData] = useState({
        name: treatment?.name || '',
        slug: treatment?.slug || '',
        tagline: treatment?.tagline || '',
        overview: treatment?.overview || '',
        procedures: treatment?.procedures || '',
        heroImage: treatment?.heroImage || '',
    });
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const url = treatment
                ? `/api/admin/cms/treatments/${treatment.id}`
                : '/api/admin/cms/treatments';
            const method = treatment ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                onSave();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to save treatment');
            }
        } catch (error) {
            console.error('Error saving treatment:', error);
            alert('Failed to save treatment');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2>{treatment ? 'Edit Treatment' : 'New Treatment'}</h2>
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
                        <label>Procedures</label>
                        <textarea
                            value={formData.procedures}
                            onChange={(e) => setFormData({ ...formData, procedures: e.target.value })}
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
