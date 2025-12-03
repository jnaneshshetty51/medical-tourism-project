'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, Plus, Search, Edit2, Trash2, Building2, HelpCircle, Calendar, X, Image as ImageIcon } from 'lucide-react';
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
        setLoading(true);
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

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) return;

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

    // Calculate stats
    const totalTreatments = treatments.length;
    const totalHospitals = treatments.reduce((sum, t) => sum + (t._count?.hospitals || 0), 0);
    const totalFAQs = treatments.reduce((sum, t) => sum + (t._count?.faqs || 0), 0);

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
                            <h1>Treatments</h1>
                            <p className={styles.headerSubtitle}>Manage medical procedures and treatments</p>
                        </div>
                    </div>
                    <button onClick={openCreateModal} className={styles.createBtn}>
                        <Plus className={styles.btnIcon} />
                        New Treatment
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsCard}>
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
                        <Building2 className={styles.statIconSvg} style={{ color: '#3b82f6' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Hospitals</p>
                        <h3 className={styles.statValue}>{totalHospitals}</h3>
                    </div>
                </div>
                <div className={styles.statItem}>
                    <div className={styles.statIcon} style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                        <HelpCircle className={styles.statIconSvg} style={{ color: '#f59e0b' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total FAQs</p>
                        <h3 className={styles.statValue}>{totalFAQs}</h3>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className={styles.filtersCard}>
                <div className={styles.searchBox}>
                    <Search className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search treatments by name, slug, or tagline..."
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

            {/* Treatments Table */}
            {loading ? (
                <div className={styles.loadingState}>
                    <div className={styles.loadingSpinner}></div>
                    <p>Loading treatments...</p>
                </div>
            ) : treatments.length === 0 ? (
                <div className={styles.emptyState}>
                    <FileText className={styles.emptyIcon} />
                    <h3>No treatments found</h3>
                    <p>
                        {search
                            ? `No treatments match "${search}". Try a different search term.`
                            : 'Get started by creating your first treatment.'}
                    </p>
                    {!search && (
                        <button onClick={openCreateModal} className={styles.emptyActionBtn}>
                            <Plus className={styles.btnIcon} />
                            Create First Treatment
                        </button>
                    )}
                </div>
            ) : (
                <div className={styles.tableCard}>
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead className={styles.tableHead}>
                                <tr>
                                    <th className={styles.tableHeaderCell}>Treatment</th>
                                    <th className={styles.tableHeaderCell}>Slug</th>
                                    <th className={styles.tableHeaderCell}>Tagline</th>
                                    <th className={styles.tableHeaderCell}>Hospitals</th>
                                    <th className={styles.tableHeaderCell}>FAQs</th>
                                    <th className={styles.tableHeaderCell}>Created</th>
                                    <th className={styles.tableHeaderCell}>Actions</th>
                                </tr>
                            </thead>
                            <tbody className={styles.tableBody}>
                                {treatments.map((treatment) => (
                                    <tr key={treatment.id} className={styles.tableRow}>
                                        <td className={styles.tableCell}>
                                            <div className={styles.treatmentCell}>
                                                {treatment.heroImage && (
                                                    <img
                                                        src={treatment.heroImage}
                                                        alt={treatment.name}
                                                        className={styles.treatmentImage}
                                                    />
                                                )}
                                                <div className={styles.treatmentInfo}>
                                                    <span className={styles.treatmentName}>{treatment.name}</span>
                                                    {treatment.overview && (
                                                        <p className={styles.treatmentOverview}>
                                                            {treatment.overview.substring(0, 60)}
                                                            {treatment.overview.length > 60 ? '...' : ''}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <code className={styles.slugCode}>{treatment.slug}</code>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <span className={styles.taglineText}>
                                                {treatment.tagline || (
                                                    <span className={styles.emptyText}>—</span>
                                                )}
                                            </span>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.countBadge}>
                                                <Building2 className={styles.countIcon} />
                                                <span>{treatment._count?.hospitals || 0}</span>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.countBadge} style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                                                <HelpCircle className={styles.countIcon} />
                                                <span>{treatment._count?.faqs || 0}</span>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.dateCell}>
                                                <Calendar className={styles.dateIcon} />
                                                <span>
                                                    {new Date(treatment.createdAt).toLocaleDateString('en-US', {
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
                                                    onClick={() => openEditModal(treatment)}
                                                    className={styles.editBtn}
                                                    title="Edit treatment"
                                                >
                                                    <Edit2 className={styles.actionIcon} />
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(treatment.id, treatment.name)}
                                                    className={styles.deleteBtn}
                                                    title="Delete treatment"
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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
                    <h2 className={styles.modalTitle}>
                        {treatment ? 'Edit Treatment' : 'New Treatment'}
                    </h2>
                    <button onClick={onClose} className={styles.closeBtn}>
                        <X className={styles.closeIcon} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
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
                            placeholder="e.g., Cardiac Surgery"
                        />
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
                            placeholder="Provide a comprehensive overview of this treatment..."
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Procedures</label>
                        <textarea
                            name="procedures"
                            value={formData.procedures}
                            onChange={handleChange}
                            rows={4}
                            className={styles.textarea}
                            placeholder="List the procedures included in this treatment..."
                        />
                    </div>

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
