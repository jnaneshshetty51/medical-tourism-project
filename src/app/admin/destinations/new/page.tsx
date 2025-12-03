'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, ArrowLeft, Save, Image as ImageIcon, FileText, Globe, Building2, Plane, Home, Search } from 'lucide-react';
import ImageUpload from '@/components/ImageUpload';
import styles from './new.module.css';

export default function NewDestinationPage() {
    const router = useRouter();
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        tagline: '',
        overview: '',
        medicalStrengths: '',
        popularTreatments: '',
        keyHospitals: '',
        connectivity: '',
        environment: '',
        stayOptions: '',
        heroImage: '',
        seoTitle: '',
        seoDesc: ''
    });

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
            const res = await fetch('/api/admin/destinations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                router.push('/admin/destinations');
            } else {
                const data = await res.json();
                alert(data.error || 'Error saving destination');
            }
        } catch (error) {
            console.error('Error saving destination:', error);
            alert('Error saving destination');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <button
                    onClick={() => router.back()}
                    className={styles.backBtn}
                >
                    <ArrowLeft className={styles.backIcon} />
                    Back
                </button>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <MapPin className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>New Destination</h1>
                            <p className={styles.headerSubtitle}>Add a new destination to your medical tourism platform</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className={styles.form}>
                {/* Basic Information Section */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <FileText className={styles.sectionIcon} />
                        <h2 className={styles.sectionTitle}>Basic Information</h2>
                    </div>
                    <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>
                                Destination Name <span className={styles.required}>*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                className={styles.input}
                                placeholder="e.g., Bangalore, Mumbai"
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>
                                URL Slug
                            </label>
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
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>
                            Tagline
                        </label>
                        <input
                            type="text"
                            name="tagline"
                            value={formData.tagline}
                            onChange={handleChange}
                            className={styles.input}
                            placeholder="A short, compelling tagline for this destination"
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>
                            Overview
                        </label>
                        <textarea
                            name="overview"
                            value={formData.overview}
                            onChange={handleChange}
                            rows={5}
                            className={styles.textarea}
                            placeholder="Provide a comprehensive overview of this destination..."
                        />
                    </div>
                </div>

                {/* Medical Information Section */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <Building2 className={styles.sectionIcon} />
                        <h2 className={styles.sectionTitle}>Medical Information</h2>
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>
                            Medical Strengths
                        </label>
                        <textarea
                            name="medicalStrengths"
                            value={formData.medicalStrengths}
                            onChange={handleChange}
                            rows={4}
                            className={styles.textarea}
                            placeholder="List the medical specialties and strengths of this destination..."
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>
                            Popular Treatments
                        </label>
                        <textarea
                            name="popularTreatments"
                            value={formData.popularTreatments}
                            onChange={handleChange}
                            rows={4}
                            className={styles.textarea}
                            placeholder="List popular medical treatments available in this destination..."
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>
                            Key Hospitals
                        </label>
                        <textarea
                            name="keyHospitals"
                            value={formData.keyHospitals}
                            onChange={handleChange}
                            rows={4}
                            className={styles.textarea}
                            placeholder="List key hospitals and medical facilities..."
                        />
                    </div>
                </div>

                {/* Travel & Logistics Section */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <Plane className={styles.sectionIcon} />
                        <h2 className={styles.sectionTitle}>Travel & Logistics</h2>
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>
                            Connectivity
                        </label>
                        <textarea
                            name="connectivity"
                            value={formData.connectivity}
                            onChange={handleChange}
                            rows={3}
                            className={styles.textarea}
                            placeholder="Information about airports, transportation, and connectivity..."
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>
                            Environment & Climate
                        </label>
                        <textarea
                            name="environment"
                            value={formData.environment}
                            onChange={handleChange}
                            rows={3}
                            className={styles.textarea}
                            placeholder="Describe the environment, climate, and local conditions..."
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>
                            Stay Options
                        </label>
                        <textarea
                            name="stayOptions"
                            value={formData.stayOptions}
                            onChange={handleChange}
                            rows={3}
                            className={styles.textarea}
                            placeholder="Information about accommodation options..."
                        />
                    </div>
                </div>

                {/* Media Section */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <ImageIcon className={styles.sectionIcon} />
                        <h2 className={styles.sectionTitle}>Media</h2>
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>
                            Hero Image URL
                        </label>
                        <input
                            type="url"
                            name="heroImage"
                            value={formData.heroImage}
                            onChange={handleChange}
                            className={styles.input}
                            placeholder="https://example.com/image.jpg"
                        />
                        <small className={styles.helpText}>URL of the hero image for this destination</small>
                    </div>
                    {formData.heroImage && (
                        <div className={styles.imagePreview}>
                            <img src={formData.heroImage} alt="Hero preview" className={styles.previewImage} />
                        </div>
                    )}
                </div>

                {/* SEO Section */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <Search className={styles.sectionIcon} />
                        <h2 className={styles.sectionTitle}>SEO Settings</h2>
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>
                            SEO Title
                        </label>
                        <input
                            type="text"
                            name="seoTitle"
                            value={formData.seoTitle}
                            onChange={handleChange}
                            className={styles.input}
                            placeholder="SEO optimized title for search engines"
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>
                            SEO Description
                        </label>
                        <textarea
                            name="seoDesc"
                            value={formData.seoDesc}
                            onChange={handleChange}
                            rows={3}
                            className={styles.textarea}
                            placeholder="SEO meta description (150-160 characters recommended)"
                            maxLength={160}
                        />
                        <small className={styles.helpText}>
                            {formData.seoDesc.length}/160 characters
                        </small>
                    </div>
                </div>

                {/* Form Actions */}
                <div className={styles.formActions}>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className={styles.cancelBtn}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className={styles.submitBtn}
                    >
                        {saving ? (
                            <>
                                <div className={styles.spinner}></div>
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className={styles.btnIcon} />
                                Create Destination
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

