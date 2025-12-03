'use client';

import { useState, useEffect } from 'react';
import { Building2, Plus, Search, Edit2, Trash2, MapPin, FileText, DollarSign, Calendar, X } from 'lucide-react';
import styles from './hospitals.module.css';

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
        setLoading(true);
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

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) return;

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

    // Calculate stats
    const totalHospitals = hospitals.length;
    const totalTreatments = hospitals.reduce((sum, h) => sum + (h._count?.treatments || 0), 0);
    const totalQuotes = hospitals.reduce((sum, h) => sum + (h._count?.quotes || 0), 0);

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <Building2 className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>Hospitals</h1>
                            <p className={styles.headerSubtitle}>Manage healthcare facilities and medical centers</p>
                        </div>
                    </div>
                    <button onClick={() => setShowModal(true)} className={styles.createBtn}>
                        <Plus className={styles.btnIcon} />
                        New Hospital
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsCard}>
                <div className={styles.statItem}>
                    <div className={styles.statIcon} style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                        <Building2 className={styles.statIconSvg} style={{ color: '#10b981' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Hospitals</p>
                        <h3 className={styles.statValue}>{totalHospitals}</h3>
                    </div>
                </div>
                <div className={styles.statItem}>
                    <div className={styles.statIcon} style={{ background: 'rgba(17, 118, 110, 0.1)' }}>
                        <FileText className={styles.statIconSvg} style={{ color: 'var(--premium-primary)' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Treatments</p>
                        <h3 className={styles.statValue}>{totalTreatments}</h3>
                    </div>
                </div>
                <div className={styles.statItem}>
                    <div className={styles.statIcon} style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                        <DollarSign className={styles.statIconSvg} style={{ color: '#3b82f6' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Quotes</p>
                        <h3 className={styles.statValue}>{totalQuotes}</h3>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className={styles.filtersCard}>
                <div className={styles.searchBox}>
                    <Search className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search hospitals by name, city, or destination..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className={styles.searchInput}
                    />
                    {search && (
                        <button
                            onClick={() => setSearch('')}
                            className={styles.clearSearch}
                            title="Clear search"
                        >
                            ×
                        </button>
                    )}
                </div>
            </div>

            {/* Hospitals Table */}
            {loading ? (
                <div className={styles.loadingState}>
                    <div className={styles.loadingSpinner}></div>
                    <p>Loading hospitals...</p>
                </div>
            ) : hospitals.length === 0 ? (
                <div className={styles.emptyState}>
                    <Building2 className={styles.emptyIcon} />
                    <h3>No hospitals found</h3>
                    <p>
                        {search
                            ? `No hospitals match "${search}". Try a different search term.`
                            : 'Get started by creating your first hospital.'}
                    </p>
                    {!search && (
                        <button onClick={() => setShowModal(true)} className={styles.emptyActionBtn}>
                            <Plus className={styles.btnIcon} />
                            Create First Hospital
                        </button>
                    )}
                </div>
            ) : (
                <div className={styles.tableCard}>
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead className={styles.tableHead}>
                                <tr>
                                    <th className={styles.tableHeaderCell}>Hospital</th>
                                    <th className={styles.tableHeaderCell}>City</th>
                                    <th className={styles.tableHeaderCell}>Destination</th>
                                    <th className={styles.tableHeaderCell}>Treatments</th>
                                    <th className={styles.tableHeaderCell}>Quotes</th>
                                    <th className={styles.tableHeaderCell}>Created</th>
                                    <th className={styles.tableHeaderCell}>Actions</th>
                                </tr>
                            </thead>
                            <tbody className={styles.tableBody}>
                                {hospitals.map((hospital) => (
                                    <tr key={hospital.id} className={styles.tableRow}>
                                        <td className={styles.tableCell}>
                                            <div className={styles.hospitalCell}>
                                                {hospital.logo ? (
                                                    <img
                                                        src={hospital.logo}
                                                        alt={hospital.name}
                                                        className={styles.hospitalLogo}
                                                    />
                                                ) : hospital.heroImage ? (
                                                    <img
                                                        src={hospital.heroImage}
                                                        alt={hospital.name}
                                                        className={styles.hospitalImage}
                                                    />
                                                ) : (
                                                    <div className={styles.hospitalPlaceholder}>
                                                        <Building2 className={styles.placeholderIcon} />
                                                    </div>
                                                )}
                                                <div className={styles.hospitalInfo}>
                                                    <span className={styles.hospitalName}>{hospital.name}</span>
                                                    {hospital.tagline && (
                                                        <p className={styles.hospitalTagline}>{hospital.tagline}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.cityCell}>
                                                <MapPin className={styles.cityIcon} />
                                                <span>{hospital.city}</span>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            {hospital.destination ? (
                                                <span className={styles.destinationBadge}>
                                                    {hospital.destination.name}
                                                </span>
                                            ) : (
                                                <span className={styles.emptyText}>—</span>
                                            )}
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.countBadge}>
                                                <FileText className={styles.countIcon} />
                                                <span>{hospital._count?.treatments || 0}</span>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.countBadge} style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                                                <DollarSign className={styles.countIcon} />
                                                <span>{hospital._count?.quotes || 0}</span>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.dateCell}>
                                                <Calendar className={styles.dateIcon} />
                                                <span>
                                                    {new Date(hospital.createdAt).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </span>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.actionButtons}>
                                                <button
                                                    onClick={() => {
                                                        setEditingHospital(hospital);
                                                        setShowModal(true);
                                                    }}
                                                    className={styles.editBtn}
                                                    title="Edit hospital"
                                                >
                                                    <Edit2 className={styles.actionIcon} />
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(hospital.id, hospital.name)}
                                                    className={styles.deleteBtn}
                                                    title="Delete hospital"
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

            {/* Modal */}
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        
        // Auto-generate slug from name
        if (name === 'name' && !formData.slug) {
            const slug = value
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            setFormData(prev => ({ ...prev, slug }));
        }
    };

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
                    <h2 className={styles.modalTitle}>
                        {hospital ? 'Edit Hospital' : 'New Hospital'}
                    </h2>
                    <button onClick={onClose} className={styles.closeBtn}>
                        <X className={styles.closeIcon} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>
                                Name <span className={styles.required}>*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                className={styles.input}
                                placeholder="e.g., Apollo Hospitals"
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>
                                City <span className={styles.required}>*</span>
                            </label>
                            <input
                                type="text"
                                name="city"
                                value={formData.city}
                                onChange={handleChange}
                                required
                                className={styles.input}
                                placeholder="e.g., Bangalore"
                            />
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Slug</label>
                        <input
                            type="text"
                            name="slug"
                            value={formData.slug}
                            onChange={handleChange}
                            className={styles.input}
                            placeholder="Auto-generated from name"
                        />
                        <small className={styles.helpText}>Leave empty to auto-generate from name</small>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Destination</label>
                        <select
                            name="destinationId"
                            value={formData.destinationId}
                            onChange={handleChange}
                            className={styles.select}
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
                        <label className={styles.label}>Tagline</label>
                        <input
                            type="text"
                            name="tagline"
                            value={formData.tagline}
                            onChange={handleChange}
                            className={styles.input}
                            placeholder="A short, compelling tagline"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Overview</label>
                        <textarea
                            name="overview"
                            value={formData.overview}
                            onChange={handleChange}
                            rows={4}
                            className={styles.textarea}
                            placeholder="Provide a comprehensive overview of this hospital..."
                        />
                    </div>

                    <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Hero Image URL</label>
                            <input
                                type="url"
                                name="heroImage"
                                value={formData.heroImage}
                                onChange={handleChange}
                                className={styles.input}
                                placeholder="https://example.com/image.jpg"
                            />
                            {formData.heroImage && (
                                <div className={styles.imagePreview}>
                                    <img src={formData.heroImage} alt="Hero preview" className={styles.previewImage} />
                                </div>
                            )}
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Logo URL</label>
                            <input
                                type="url"
                                name="logo"
                                value={formData.logo}
                                onChange={handleChange}
                                className={styles.input}
                                placeholder="https://example.com/logo.png"
                            />
                            {formData.logo && (
                                <div className={styles.imagePreview}>
                                    <img src={formData.logo} alt="Logo preview" className={styles.previewImage} />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className={styles.formActions}>
                        <button type="button" onClick={onClose} className={styles.cancelBtn}>
                            Cancel
                        </button>
                        <button type="submit" disabled={saving} className={styles.saveBtn}>
                            {saving ? (
                                <>
                                    <div className={styles.spinner}></div>
                                    Saving...
                                </>
                            ) : (
                                'Save'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
