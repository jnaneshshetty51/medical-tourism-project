'use client';

import { useState, useEffect } from 'react';
import styles from './settings.module.css';

export default function SettingsPage() {
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const [settings, setSettings] = useState({
        platformName: 'AstraVeda Admin',
        supportEmail: 'support@astraveda.com',
        supportPhone: '',
        companyAddress: '',
        enable2FA: false,
        sessionTimeout: '30',
        emailNotifications: true,
        smsNotifications: false,
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/admin/settings');
            if (res.ok) {
                const data = await res.json();
                setSettings(data.settings || settings);
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        try {
            const res = await fetch('/api/admin/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings),
            });

            if (res.ok) {
                setMessage({ type: 'success', text: 'Settings saved successfully!' });
            } else {
                const data = await res.json();
                setMessage({ type: 'error', text: data.error || 'Failed to save settings. Please try again.' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to save settings. Please try again.' });
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (field: string, value: string | boolean) => {
        setSettings((prev) => ({ ...prev, [field]: value }));
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Settings</h1>
                <p className={styles.subtitle}>Manage your platform configuration</p>
            </div>

            {message && (
                <div className={`${styles.message} ${styles[message.type]}`}>
                    {message.text}
                </div>
            )}

            <form onSubmit={handleSubmit} className={styles.form}>
                {/* General Settings */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <h2>General Settings</h2>
                        <p>Basic platform information and branding</p>
                    </div>
                    <div className={styles.sectionContent}>
                        <div className={styles.field}>
                            <label htmlFor="platformName">Platform Name</label>
                            <input
                                type="text"
                                id="platformName"
                                value={settings.platformName}
                                onChange={(e) => handleChange('platformName', e.target.value)}
                                placeholder="AstraVeda Admin"
                            />
                            <span className={styles.helpText}>
                                The name displayed on the dashboard and emails
                            </span>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="supportEmail">Support Email</label>
                            <input
                                type="email"
                                id="supportEmail"
                                value={settings.supportEmail}
                                onChange={(e) => handleChange('supportEmail', e.target.value)}
                                placeholder="support@astraveda.com"
                            />
                            <span className={styles.helpText}>
                                Email address for support inquiries
                            </span>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="supportPhone">Support Phone</label>
                            <input
                                type="tel"
                                id="supportPhone"
                                value={settings.supportPhone}
                                onChange={(e) => handleChange('supportPhone', e.target.value)}
                                placeholder="+1 (555) 123-4567"
                            />
                            <span className={styles.helpText}>
                                Phone number for customer support
                            </span>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="companyAddress">Company Address</label>
                            <textarea
                                id="companyAddress"
                                value={settings.companyAddress}
                                onChange={(e) => handleChange('companyAddress', e.target.value)}
                                placeholder="123 Medical Street, City, State, ZIP"
                                rows={3}
                            />
                            <span className={styles.helpText}>
                                Physical address for legal documents
                            </span>
                        </div>
                    </div>
                </div>

                {/* Security Settings */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <h2>Security</h2>
                        <p>Manage security and authentication settings</p>
                    </div>
                    <div className={styles.sectionContent}>
                        <div className={styles.field}>
                            <div className={styles.toggleField}>
                                <div>
                                    <label htmlFor="enable2FA">Two-Factor Authentication</label>
                                    <span className={styles.helpText}>
                                        Require 2FA for all admin accounts
                                    </span>
                                </div>
                                <label className={styles.toggle}>
                                    <input
                                        type="checkbox"
                                        id="enable2FA"
                                        checked={settings.enable2FA}
                                        onChange={(e) => handleChange('enable2FA', e.target.checked)}
                                    />
                                    <span className={styles.toggleSlider}></span>
                                </label>
                            </div>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="sessionTimeout">Session Timeout (minutes)</label>
                            <select
                                id="sessionTimeout"
                                value={settings.sessionTimeout}
                                onChange={(e) => handleChange('sessionTimeout', e.target.value)}
                            >
                                <option value="15">15 minutes</option>
                                <option value="30">30 minutes</option>
                                <option value="60">1 hour</option>
                                <option value="120">2 hours</option>
                                <option value="480">8 hours</option>
                            </select>
                            <span className={styles.helpText}>
                                Automatically log out users after inactivity
                            </span>
                        </div>
                    </div>
                </div>

                {/* Notification Settings */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <h2>Notifications</h2>
                        <p>Configure notification preferences</p>
                    </div>
                    <div className={styles.sectionContent}>
                        <div className={styles.field}>
                            <div className={styles.toggleField}>
                                <div>
                                    <label htmlFor="emailNotifications">Email Notifications</label>
                                    <span className={styles.helpText}>
                                        Send email notifications for important events
                                    </span>
                                </div>
                                <label className={styles.toggle}>
                                    <input
                                        type="checkbox"
                                        id="emailNotifications"
                                        checked={settings.emailNotifications}
                                        onChange={(e) => handleChange('emailNotifications', e.target.checked)}
                                    />
                                    <span className={styles.toggleSlider}></span>
                                </label>
                            </div>
                        </div>

                        <div className={styles.field}>
                            <div className={styles.toggleField}>
                                <div>
                                    <label htmlFor="smsNotifications">SMS Notifications</label>
                                    <span className={styles.helpText}>
                                        Send SMS notifications for urgent updates
                                    </span>
                                </div>
                                <label className={styles.toggle}>
                                    <input
                                        type="checkbox"
                                        id="smsNotifications"
                                        checked={settings.smsNotifications}
                                        onChange={(e) => handleChange('smsNotifications', e.target.checked)}
                                    />
                                    <span className={styles.toggleSlider}></span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className={styles.actions}>
                    <button
                        type="submit"
                        className={styles.saveBtn}
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                        type="button"
                        className={styles.cancelBtn}
                        onClick={() => window.location.reload()}
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}
