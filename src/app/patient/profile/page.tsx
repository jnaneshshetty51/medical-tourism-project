'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import styles from './profile.module.css';

interface UserProfile {
    id: string;
    name: string | null;
    email: string | null;
    phone: string | null;
    dateOfBirth: string | null;
    gender: string | null;
    country: string | null;
    city: string | null;
    address: string | null;
    emergencyContact: string | null;
    emergencyPhone: string | null;
    notificationPreference?: {
        emailEnabled: boolean;
        pushEnabled: boolean;
        smsEnabled: boolean;
        inAppEnabled: boolean;
    };
    preferredLanguage: string;
}

export default function PatientProfilePage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        dateOfBirth: '',
        gender: '',
        country: '',
        city: '',
        address: '',
        emergencyContact: '',
        emergencyPhone: '',
        currentPassword: '',
        password: '',
        confirmPassword: '',
        emailEnabled: true,
        pushEnabled: true,
        smsEnabled: false,
        inAppEnabled: true,
        preferredLanguage: 'en',
    });

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated') {
            fetchProfile();
        }
    }, [status, router]);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/patient/profile');
            if (res.ok) {
                const data = await res.json();
                const user = data.user;
                setProfile(user);
                setFormData({
                    name: user.name || '',
                    phone: user.phone || '',
                    dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
                    gender: user.gender || '',
                    country: user.country || '',
                    city: user.city || '',
                    address: user.address || '',
                    emergencyContact: user.emergencyContact || '',
                    emergencyPhone: user.emergencyPhone || '',
                    password: '',
                    confirmPassword: '',
                    emailEnabled: user.notificationPreference?.emailEnabled ?? true,
                    pushEnabled: user.notificationPreference?.pushEnabled ?? true,
                    smsEnabled: user.notificationPreference?.smsEnabled ?? false,
                    inAppEnabled: user.notificationPreference?.inAppEnabled ?? true,
                    preferredLanguage: user.preferredLanguage || 'en',
                });
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.password && formData.password !== formData.confirmPassword) {
            alert('Passwords do not match');
            return;
        }

        try {
            setSaving(true);
            const updateData: any = {
                name: formData.name,
                phone: formData.phone,
                dateOfBirth: formData.dateOfBirth,
                gender: formData.gender,
                country: formData.country,
                city: formData.city,
                address: formData.address,
                emergencyContact: formData.emergencyContact,
                emergencyPhone: formData.emergencyPhone,
                notificationPreferences: {
                    emailEnabled: formData.emailEnabled,
                    pushEnabled: formData.pushEnabled,
                    smsEnabled: formData.smsEnabled,
                    inAppEnabled: formData.inAppEnabled,
                },
                preferredLanguage: formData.preferredLanguage,
            };

            // Handle password change separately to trigger session invalidation
            if (formData.password) {
                if (!formData.currentPassword) {
                    alert('Please enter your current password to change it');
                    setSaving(false);
                    return;
                }

                // First change password (this will invalidate sessions)
                const passwordRes = await fetch('/api/auth/change-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        currentPassword: formData.currentPassword,
                        newPassword: formData.password,
                    }),
                });

                if (!passwordRes.ok) {
                    const passwordData = await passwordRes.json();
                    alert(passwordData.error || 'Failed to change password');
                    setSaving(false);
                    return;
                }

                // Password changed successfully, user will need to log in again
                alert('Password changed successfully. You will be logged out for security.');
                window.location.href = '/login?passwordChanged=true';
                return;
            }

            const res = await fetch('/api/patient/profile', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updateData),
            });

            if (res.ok) {
                alert('Profile updated successfully!');
                fetchProfile();
                setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to update profile');
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Failed to update profile. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    if (status === 'loading' || loading) {
        return (
            <div className="p-8">Loading profile...</div>
        );
    }

    return (
        <>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Profile Settings</h1>
                    <p className={styles.pageDescription}>
                        Manage your personal information and preferences.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className={styles.profileForm}>
                {/* Personal Information */}
                <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Personal Information</h2>
                    <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                            <label>Full Name *</label>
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
                                value={profile?.email || ''}
                                disabled
                                className={styles.disabled}
                            />
                            <small className={styles.helpText}>Email cannot be changed</small>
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
                            <label>Date of Birth</label>
                            <input
                                type="date"
                                value={formData.dateOfBirth}
                                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Gender</label>
                            <select
                                value={formData.gender}
                                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                            >
                                <option value="">Select...</option>
                                <option value="MALE">Male</option>
                                <option value="FEMALE">Female</option>
                                <option value="OTHER">Other</option>
                                <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                            </select>
                        </div>
                        <div className={styles.formGroup}>
                            <label>Country</label>
                            <input
                                type="text"
                                value={formData.country}
                                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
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
                        <div className={styles.formGroup}>
                            <label>Preferred Language</label>
                            <select
                                value={formData.preferredLanguage}
                                onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value })}
                            >
                                <option value="en">English (Official Clinical)</option>
                                <option value="ar">Arabic (العربية)</option>
                                <option value="fr">French (Français)</option>
                                <option value="hi">Hindi (हिन्दी)</option>
                                <option value="es">Spanish (Español)</option>
                                <option value="ru">Russian (Русский)</option>
                            </select>
                            <small className={styles.helpText}>Dynamic medical summaries will be translated to this language</small>
                        </div>
                    </div>
                </div>

                {/* Emergency Contact */}
                <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Emergency Contact</h2>
                    <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                            <label>Emergency Contact Name</label>
                            <input
                                type="text"
                                value={formData.emergencyContact}
                                onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Emergency Contact Phone</label>
                            <input
                                type="tel"
                                value={formData.emergencyPhone}
                                onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })}
                            />
                        </div>
                    </div>
                </div>

                {/* Password Change */}
                <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Change Password</h2>
                    <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                            <label>Current Password</label>
                            <input
                                type="password"
                                value={formData.currentPassword}
                                onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                                placeholder="Enter your current password"
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>New Password</label>
                            <input
                                type="password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                placeholder="Enter new password"
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Confirm New Password</label>
                            <input
                                type="password"
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                placeholder="Confirm new password"
                            />
                        </div>
                    </div>
                </div>

                {/* Notification Preferences */}
                <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Notification Preferences</h2>
                    <div className={styles.preferencesGrid}>
                        <label className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                checked={formData.emailEnabled}
                                onChange={(e) => setFormData({ ...formData, emailEnabled: e.target.checked })}
                            />
                            <span>Email Notifications</span>
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                checked={formData.pushEnabled}
                                onChange={(e) => setFormData({ ...formData, pushEnabled: e.target.checked })}
                            />
                            <span>Push Notifications</span>
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                checked={formData.smsEnabled}
                                onChange={(e) => setFormData({ ...formData, smsEnabled: e.target.checked })}
                            />
                            <span>SMS Notifications</span>
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                checked={formData.inAppEnabled}
                                onChange={(e) => setFormData({ ...formData, inAppEnabled: e.target.checked })}
                            />
                            <span>In-App Notifications</span>
                        </label>
                    </div>
                </div>

                {/* Submit Button */}
                <div className={styles.formActions}>
                    <button
                        type="submit"
                        disabled={saving}
                        className={styles.submitButton}
                    >
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>

            {/* Help Button - Always Available */}
            <HelpButton />
        </>
    );
}












