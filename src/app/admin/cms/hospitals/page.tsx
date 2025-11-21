'use client';

import { useState, useEffect } from 'react';
import styles from '../treatments/treatments.module.css';

interface Hospital {
    id: string;
    name: string;
    slug: string;
    city: string;
    tagline?: string;
    overview?: string;
    destinationId?: string;
    heroImage?: string;
    logo?: string;
    createdAt: string;
    destination?: {
        id: string;
        name: string;
    };
    _count?: {
        treatments: number;
        quotes: number;
    };
}

interface Destination {
    id: string;
    name: string;
}

export default function HospitalsPage() {
    const [hospitals, setHospitals] = useState<Hospital[]>([]);
    const [destinations, setDestinations] = useState<Destination[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingHospital, setEditingHospital] = useState<Hospital | null>(null);

    useEffect(() => {
        fetchDestinations();
    }, []);

    useEffect(() => {
        fetchHospitals();
    }, [search]);

    const fetchDestinations = async () => {
        try {
            const res = await fetch('/api/admin/cms/destinations');
            const data = await res.json();
            setDestinations(data.destinations || []);
        } catch (error) {
            console.error('Error fetching destinations:', error);
        }
    };

    const fetchHospitals = async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);

            const res = await fetch(`/api/admin/cms/hospitals?${params}`);
            const data = await res.json();
            setHospitals(data.hospitals || []);
        } catch (error) {
            console.error('Error fetching hospitals:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this hospital?')) return;

        try {
            const res = await fetch(`/api/admin/cms/hospitals/${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                fetchHospitals();
            } else {
                alert('Failed to delete hospital');
            }
        } catch (error) {
            console.error('Error deleting hospital:', error);
            alert('Failed to delete hospital');
        }
    };

    return (
        <div className={styles.container}>
                <div className={styles.header}>
                    <div>
                        <h1>Hospitals</h1>
                        <p>Manage healthcare facilities</p>
                    </div>
                    <button onClick={() => setShowModal(true)} className={styles.createBtn}>
                        + New Hospital
                    </button>
                </div>

                <div className={styles.filters}>
                    <input
                        type="text"
                        placeholder="Search hospitals..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className={styles.searchInput}
                    />
                </div>

                {loading ? (
                    <div className={styles.loading}>Loading...</div>
                ) : hospitals.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No hospitals found</p>
                        <button onClick={() => setShowModal(true)} className={styles.createBtn}>
                            Create First Hospital
                        </button>
                    </div>
                ) : (
                    <div className={styles.table}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>City</th>
                                    <th>Destination</th>
                                    <th>Treatments</th>
                                    <th>Quotes</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {hospitals.map((hospital) => (
                                    <tr key={hospital.id}>
                                        <td className={styles.name}>{hospital.name}</td>
                                        <td>{hospital.city}</td>
                                        <td>{hospital.destination?.name || '-'}</td>
                                        <td>{hospital._count?.treatments || 0}</td>
                                        <td>{hospital._count?.quotes || 0}</td>
                                        <td>{new Date(hospital.createdAt).toLocaleDateString()}</td>
                                        <td className={styles.actions}>
                                            <button
                                                onClick={() => {
                                                    setEditingHospital(hospital);
                                                    setShowModal(true);
                                                }}
                                                className={styles.editBtn}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(hospital.id)}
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
                    <HospitalModal
                        hospital={editingHospital}
                        destinations={destinations}
                        onClose={() => {
                            setShowModal(false);
                            setEditingHospital(null);
                        }}
                        onSave={() => {
                            setShowModal(false);
                            setEditingHospital(null);
                            fetchHospitals();
                        }}
                    />
                )}
            </div>
    );
}

function HospitalModal({
    hospital,
    destinations,
    onClose,
    onSave,
}: {
    hospital: Hospital | null;
    destinations: Destination[];
    onClose: () => void;
    onSave: () => void;
}) {
    const [formData, setFormData] = useState({
        name: hospital?.name || '',
        slug: hospital?.slug || '',
        city: hospital?.city || '',
        tagline: hospital?.tagline || '',
        overview: hospital?.overview || '',
        destinationId: hospital?.destinationId || '',
        heroImage: hospital?.heroImage || '',
        logo: hospital?.logo || '',
    });
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const url = hospital
                ? `/api/admin/cms/hospitals/${hospital.id}`
                : '/api/admin/cms/hospitals';
            const method = hospital ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                onSave();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to save hospital');
            }
        } catch (error) {
            console.error('Error saving hospital:', error);
            alert('Failed to save hospital');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2>{hospital ? 'Edit Hospital' : 'New Hospital'}</h2>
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
                        <label>City *</label>
                        <input
                            type="text"
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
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
                        <label>Destination</label>
                        <select
                            value={formData.destinationId}
                            onChange={(e) => setFormData({ ...formData, destinationId: e.target.value })}
                        >
                            <option value="">None</option>
                            {destinations.map((dest) => (
                                <option key={dest.id} value={dest.id}>
                                    {dest.name}
                                </option>
                            ))}
                        </select>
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

                    <div className={styles.formGroup}>
                        <label>Logo URL</label>
                        <input
                            type="url"
                            value={formData.logo}
                            onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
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
