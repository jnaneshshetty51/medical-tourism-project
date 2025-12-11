'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { hospitalNavLinks } from '@/lib/hospitalNav';
import styles from './settings.module.css';

interface HospitalSettings {
    id: string;
    name: string;
    description: string | null;
    address: string | null;
    city: string | null;
    phone: string | null;
    email: string | null;
    website: string | null;
}

export default function HospitalSettingsPage() {
    const [settings, setSettings] = useState<HospitalSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        address: '',
        city: '',
        phone: '',
        email: '',
        website: '',
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/hospital/settings');
            if (res.ok) {
                const data = await res.json();
                setSettings(data.hospital);
                setFormData({
                    name: data.hospital.name || '',
                    description: data.hospital.description || '',
                    address: data.hospital.address || '',
                    city: data.hospital.city || '',
                    phone: data.hospital.phone || '',
                    email: data.hospital.email || '',
                    website: data.hospital.website || '',
                });
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSaving(true);
            const res = await fetch('/api/hospital/settings', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                alert('Settings updated successfully!');
                fetchSettings();
            } else {
                alert('Failed to update settings');
            }
        } catch (error) {
            console.error('Error updating settings:', error);
            alert('Failed to update settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout navLinks={hospitalNavLinks} title="Hospital Dashboard">
                <div>Loading settings...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout navLinks={hospitalNavLinks} title="Hospital Dashboard">
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Hospital Settings</h1>
                    <p className={styles.pageDescription}>
                        Manage your hospital profile and preferences.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className={styles.settingsForm}>
                <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Hospital Information</h2>
                    <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                            <label>Hospital Name *</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Email</label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Phone</label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Website</label>
                            <input
                                type="url"
                                value={formData.website}
                                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>City</label>
                            <input
                                type="text"
                                value={formData.city}
                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Address</label>
                            <textarea
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                rows={3}
                            />
                        </div>
                        <div className={styles.formGroupFull}>
                            <label>Description</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={5}
                                placeholder="Hospital description and specialties..."
                            />
                        </div>
                    </div>
                </div>

                <div className={styles.formActions}>
                    <button
                        type="submit"
                        disabled={saving}
                        className={styles.submitButton}
                    >
                        {saving ? 'Saving...' : 'Save Settings'}
                    </button>
                </div>
            </form>
        </DashboardLayout>
    );
}









