'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Settings, Save, Bell, Mail, Smartphone, Globe } from 'lucide-react';
import { DashboardLayout, NavItem } from '@/components/layouts';
import styles from '../profile/page.module.css';

const doctorNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/doctor', icon: <Settings size={18} /> },
    { id: 'settings', label: 'Settings', href: '/doctor/settings', icon: <Settings size={18} /> },
];

export default function DoctorSettingsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [settings, setSettings] = useState({
        emailNotifications: true,
        pushNotifications: true,
        smsNotifications: false,
        caseAssignment: true,
        opinionRequested: true,
        caseUpdated: true,
        preferredLanguage: 'en',
    });

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    useEffect(() => {
        if (status === 'authenticated' && session?.user?.role === 'DOCTOR') {
            fetchSettings();
        }
    }, [status, session]);

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/doctor/settings', {
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                setSettings(data.settings || settings);
            } else {
                const errorData = await res.json();
                setError(errorData.error || 'Failed to load settings');
            }
        } catch (err) {
            console.error('Error fetching settings:', err);
            setError('An error occurred while loading settings');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setError(null);
        setSuccess(null);
        try {
            const res = await fetch('/api/doctor/settings', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(settings),
            });
            if (res.ok) {
                setSuccess('Settings saved successfully');
                setTimeout(() => setSuccess(null), 3000);
            } else {
                const errorData = await res.json();
                setError(errorData.error || 'Failed to save settings');
            }
        } catch (err) {
            console.error('Error saving settings:', err);
            setError('An error occurred while saving settings');
        } finally {
            setSaving(false);
        }
    };

    if (status === 'loading' || loading) {
        return (
            <DashboardLayout role="doctor" navItems={doctorNavItems} title="Settings">
                <div className={styles.loading}>Loading settings...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout role="doctor" navItems={doctorNavItems} title="Settings">
            <div className={styles.container}>
                <div className={styles.header}>
                    <div>
                        <h1>Settings</h1>
                        <p>Manage your preferences and notifications</p>
                    </div>
                </div>

                {error && (
                    <div className={styles.errorMessage}>
                        <p>{error}</p>
                    </div>
                )}

                {success && (
                    <div className={styles.successMessage}>
                        <p>{success}</p>
                    </div>
                )}

                <div className={styles.section}>
                    <h2>
                        <Bell size={20} />
                        Notification Preferences
                    </h2>
                    <div className={styles.formGroup}>
                        <label>
                            <input
                                type="checkbox"
                                checked={settings.emailNotifications}
                                onChange={(e) =>
                                    setSettings({ ...settings, emailNotifications: e.target.checked })
                                }
                            />
                            <span>Email Notifications</span>
                        </label>
                    </div>
                    <div className={styles.formGroup}>
                        <label>
                            <input
                                type="checkbox"
                                checked={settings.pushNotifications}
                                onChange={(e) =>
                                    setSettings({ ...settings, pushNotifications: e.target.checked })
                                }
                            />
                            <span>Push Notifications</span>
                        </label>
                    </div>
                    <div className={styles.formGroup}>
                        <label>
                            <input
                                type="checkbox"
                                checked={settings.smsNotifications}
                                onChange={(e) =>
                                    setSettings({ ...settings, smsNotifications: e.target.checked })
                                }
                            />
                            <span>SMS Notifications</span>
                        </label>
                    </div>
                </div>

                <div className={styles.section}>
                    <h2>
                        <Bell size={20} />
                        Notification Types
                    </h2>
                    <div className={styles.formGroup}>
                        <label>
                            <input
                                type="checkbox"
                                checked={settings.caseAssignment}
                                onChange={(e) =>
                                    setSettings({ ...settings, caseAssignment: e.target.checked })
                                }
                            />
                            <span>Case Assignment</span>
                        </label>
                    </div>
                    <div className={styles.formGroup}>
                        <label>
                            <input
                                type="checkbox"
                                checked={settings.opinionRequested}
                                onChange={(e) =>
                                    setSettings({ ...settings, opinionRequested: e.target.checked })
                                }
                            />
                            <span>Opinion Requested</span>
                        </label>
                    </div>
                    <div className={styles.formGroup}>
                        <label>
                            <input
                                type="checkbox"
                                checked={settings.caseUpdated}
                                onChange={(e) =>
                                    setSettings({ ...settings, caseUpdated: e.target.checked })
                                }
                            />
                            <span>Case Updated</span>
                        </label>
                    </div>
                </div>

                <div className={styles.section}>
                    <h2>
                        <Globe size={20} />
                        Language Preferences
                    </h2>
                    <div className={styles.formGroup}>
                        <label>Preferred Language</label>
                        <select
                            value={settings.preferredLanguage}
                            onChange={(e) =>
                                setSettings({ ...settings, preferredLanguage: e.target.value })
                            }
                        >
                            <option value="en">English</option>
                            <option value="es">Spanish</option>
                            <option value="fr">French</option>
                            <option value="ar">Arabic</option>
                            <option value="hi">Hindi</option>
                            <option value="ru">Russian</option>
                        </select>
                    </div>
                </div>

                <div className={styles.actions}>
                    <button
                        className={styles.saveButton}
                        onClick={handleSave}
                        disabled={saving}
                    >
                        <Save size={18} />
                        {saving ? 'Saving...' : 'Save Settings'}
                    </button>
                </div>
            </div>
        </DashboardLayout>
    );
}
