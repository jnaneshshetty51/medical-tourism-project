'use client';

import { useState, useEffect } from 'react';
import { 
    Settings, 
    Globe, 
    Shield, 
    Bell, 
    Mail, 
    Phone, 
    MapPin, 
    Clock,
    Save,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
    Lock,
    Eye,
    EyeOff,
    Database,
    Zap,
    Users,
    FileText,
    CreditCard
} from 'lucide-react';
import styles from './settings.module.css';

export default function SettingsPage() {
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('general');
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const [settings, setSettings] = useState({
        platformName: 'AstraVeda Global Care Admin',
        supportEmail: 'support@astraveda.com',
        supportPhone: '',
        companyAddress: '',
        enable2FA: false,
        sessionTimeout: '30',
        emailNotifications: true,
        smsNotifications: false,
        maintenanceMode: false,
        allowRegistration: true,
        requireEmailVerification: true,
        passwordMinLength: '8',
        maxLoginAttempts: '5',
        lockoutDuration: '30',
        apiRateLimit: '100',
        enableAuditLog: true,
        dataRetentionDays: '365',
        backupFrequency: 'daily',
        enableAnalytics: true,
        enableErrorTracking: true,
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/admin/settings');
            if (res.ok) {
                const data = await res.json();
                if (data.settings) {
                    // Merge fetched settings with defaults to ensure all fields are present
                    setSettings(prev => ({ ...prev, ...data.settings }));
                }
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

    const tabs = [
        { id: 'general', label: 'General', icon: Globe },
        { id: 'security', label: 'Security', icon: Shield },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'advanced', label: 'Advanced', icon: Zap },
    ];

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <Settings className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>Settings</h1>
                            <p className={styles.subtitle}>Manage your platform configuration and preferences</p>
                        </div>
                    </div>
                </div>
            </div>

            {message && (
                <div className={`${styles.message} ${styles[message.type]}`}>
                    {message.type === 'success' ? (
                        <CheckCircle2 className={styles.messageIcon} />
                    ) : (
                        <AlertCircle className={styles.messageIcon} />
                    )}
                    <span>{message.text}</span>
                </div>
            )}

            <div className={styles.tabs}>
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <Icon className={styles.tabIcon} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                {/* General Settings */}
                {activeTab === 'general' && (
                    <>
                        <div className={styles.section}>
                            <div className={styles.sectionHeader}>
                                <div className={styles.sectionHeaderContent}>
                                    <Globe className={styles.sectionIcon} />
                                    <div>
                                        <h2>Platform Information</h2>
                                        <p>Basic platform information and branding</p>
                                    </div>
                                </div>
                            </div>
                            <div className={styles.sectionContent}>
                                <div className={styles.field}>
                                    <label htmlFor="platformName">
                                        <Globe className={styles.fieldIcon} />
                                        Platform Name
                                    </label>
                                    <input
                                        type="text"
                                        id="platformName"
                                        value={settings.platformName}
                                        onChange={(e) => handleChange('platformName', e.target.value)}
                                        placeholder="AstraVeda Global Care Admin"
                                    />
                                    <span className={styles.helpText}>
                                        The name displayed on the dashboard and emails
                                    </span>
                                </div>

                                <div className={styles.field}>
                                    <label htmlFor="supportEmail">
                                        <Mail className={styles.fieldIcon} />
                                        Support Email
                                    </label>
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
                                    <label htmlFor="supportPhone">
                                        <Phone className={styles.fieldIcon} />
                                        Support Phone
                                    </label>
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
                                    <label htmlFor="companyAddress">
                                        <MapPin className={styles.fieldIcon} />
                                        Company Address
                                    </label>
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

                        <div className={styles.section}>
                            <div className={styles.sectionHeader}>
                                <div className={styles.sectionHeaderContent}>
                                    <Users className={styles.sectionIcon} />
                                    <div>
                                        <h2>User Management</h2>
                                        <p>Control user registration and access</p>
                                    </div>
                                </div>
                            </div>
                            <div className={styles.sectionContent}>
                                <div className={styles.field}>
                                    <div className={styles.toggleField}>
                                        <div>
                                            <label htmlFor="allowRegistration">Allow New Registrations</label>
                                            <span className={styles.helpText}>
                                                Enable or disable new user registrations
                                            </span>
                                        </div>
                                        <label className={styles.toggle}>
                                            <input
                                                type="checkbox"
                                                id="allowRegistration"
                                                checked={settings.allowRegistration}
                                                onChange={(e) => handleChange('allowRegistration', e.target.checked)}
                                            />
                                            <span className={styles.toggleSlider}></span>
                                        </label>
                                    </div>
                                </div>

                                <div className={styles.field}>
                                    <div className={styles.toggleField}>
                                        <div>
                                            <label htmlFor="requireEmailVerification">Require Email Verification</label>
                                            <span className={styles.helpText}>
                                                Users must verify their email before accessing the platform
                                            </span>
                                        </div>
                                        <label className={styles.toggle}>
                                            <input
                                                type="checkbox"
                                                id="requireEmailVerification"
                                                checked={settings.requireEmailVerification}
                                                onChange={(e) => handleChange('requireEmailVerification', e.target.checked)}
                                            />
                                            <span className={styles.toggleSlider}></span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* Security Settings */}
                {activeTab === 'security' && (
                    <>
                        <div className={styles.section}>
                            <div className={styles.sectionHeader}>
                                <div className={styles.sectionHeaderContent}>
                                    <Shield className={styles.sectionIcon} />
                                    <div>
                                        <h2>Authentication</h2>
                                        <p>Manage security and authentication settings</p>
                                    </div>
                                </div>
                            </div>
                            <div className={styles.sectionContent}>
                                <div className={styles.field}>
                                    <div className={styles.toggleField}>
                                        <div>
                                            <label htmlFor="enable2FA">
                                                <Lock className={styles.fieldIcon} />
                                                Two-Factor Authentication
                                            </label>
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
                                    <label htmlFor="sessionTimeout">
                                        <Clock className={styles.fieldIcon} />
                                        Session Timeout
                                    </label>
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

                                <div className={styles.field}>
                                    <label htmlFor="passwordMinLength">
                                        <Lock className={styles.fieldIcon} />
                                        Minimum Password Length
                                    </label>
                                    <select
                                        id="passwordMinLength"
                                        value={settings.passwordMinLength}
                                        onChange={(e) => handleChange('passwordMinLength', e.target.value)}
                                    >
                                        <option value="6">6 characters</option>
                                        <option value="8">8 characters</option>
                                        <option value="10">10 characters</option>
                                        <option value="12">12 characters</option>
                                    </select>
                                    <span className={styles.helpText}>
                                        Minimum number of characters required for passwords
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className={styles.section}>
                            <div className={styles.sectionHeader}>
                                <div className={styles.sectionHeaderContent}>
                                    <Shield className={styles.sectionIcon} />
                                    <div>
                                        <h2>Account Protection</h2>
                                        <p>Protect against unauthorized access attempts</p>
                                    </div>
                                </div>
                            </div>
                            <div className={styles.sectionContent}>
                                <div className={styles.field}>
                                    <label htmlFor="maxLoginAttempts">
                                        <Shield className={styles.fieldIcon} />
                                        Max Login Attempts
                                    </label>
                                    <select
                                        id="maxLoginAttempts"
                                        value={settings.maxLoginAttempts}
                                        onChange={(e) => handleChange('maxLoginAttempts', e.target.value)}
                                    >
                                        <option value="3">3 attempts</option>
                                        <option value="5">5 attempts</option>
                                        <option value="10">10 attempts</option>
                                    </select>
                                    <span className={styles.helpText}>
                                        Number of failed login attempts before account lockout
                                    </span>
                                </div>

                                <div className={styles.field}>
                                    <label htmlFor="lockoutDuration">
                                        <Clock className={styles.fieldIcon} />
                                        Lockout Duration (minutes)
                                    </label>
                                    <select
                                        id="lockoutDuration"
                                        value={settings.lockoutDuration}
                                        onChange={(e) => handleChange('lockoutDuration', e.target.value)}
                                    >
                                        <option value="15">15 minutes</option>
                                        <option value="30">30 minutes</option>
                                        <option value="60">1 hour</option>
                                        <option value="120">2 hours</option>
                                    </select>
                                    <span className={styles.helpText}>
                                        Duration of account lockout after max login attempts
                                    </span>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* Notification Settings */}
                {activeTab === 'notifications' && (
                    <div className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <div className={styles.sectionHeaderContent}>
                                <Bell className={styles.sectionIcon} />
                                <div>
                                    <h2>Notification Preferences</h2>
                                    <p>Configure how and when notifications are sent</p>
                                </div>
                            </div>
                        </div>
                        <div className={styles.sectionContent}>
                            <div className={styles.field}>
                                <div className={styles.toggleField}>
                                    <div>
                                        <label htmlFor="emailNotifications">
                                            <Mail className={styles.fieldIcon} />
                                            Email Notifications
                                        </label>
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
                                        <label htmlFor="smsNotifications">
                                            <Phone className={styles.fieldIcon} />
                                            SMS Notifications
                                        </label>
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
                )}

                {/* Advanced Settings */}
                {activeTab === 'advanced' && (
                    <>
                        <div className={styles.section}>
                            <div className={styles.sectionHeader}>
                                <div className={styles.sectionHeaderContent}>
                                    <Zap className={styles.sectionIcon} />
                                    <div>
                                        <h2>System Configuration</h2>
                                        <p>Advanced system settings and preferences</p>
                                    </div>
                                </div>
                            </div>
                            <div className={styles.sectionContent}>
                                <div className={styles.field}>
                                    <div className={styles.toggleField}>
                                        <div>
                                            <label htmlFor="maintenanceMode">Maintenance Mode</label>
                                            <span className={styles.helpText}>
                                                Temporarily disable platform access for maintenance
                                            </span>
                                        </div>
                                        <label className={styles.toggle}>
                                            <input
                                                type="checkbox"
                                                id="maintenanceMode"
                                                checked={settings.maintenanceMode}
                                                onChange={(e) => handleChange('maintenanceMode', e.target.checked)}
                                            />
                                            <span className={styles.toggleSlider}></span>
                                        </label>
                                    </div>
                                </div>

                                <div className={styles.field}>
                                    <label htmlFor="apiRateLimit">
                                        <Zap className={styles.fieldIcon} />
                                        API Rate Limit (requests/hour)
                                    </label>
                                    <select
                                        id="apiRateLimit"
                                        value={settings.apiRateLimit}
                                        onChange={(e) => handleChange('apiRateLimit', e.target.value)}
                                    >
                                        <option value="50">50 requests/hour</option>
                                        <option value="100">100 requests/hour</option>
                                        <option value="200">200 requests/hour</option>
                                        <option value="500">500 requests/hour</option>
                                    </select>
                                    <span className={styles.helpText}>
                                        Maximum API requests allowed per hour per user
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className={styles.section}>
                            <div className={styles.sectionHeader}>
                                <div className={styles.sectionHeaderContent}>
                                    <Database className={styles.sectionIcon} />
                                    <div>
                                        <h2>Data Management</h2>
                                        <p>Configure data retention and backup settings</p>
                                    </div>
                                </div>
                            </div>
                            <div className={styles.sectionContent}>
                                <div className={styles.field}>
                                    <div className={styles.toggleField}>
                                        <div>
                                            <label htmlFor="enableAuditLog">Enable Audit Logging</label>
                                            <span className={styles.helpText}>
                                                Track all system changes and user actions
                                            </span>
                                        </div>
                                        <label className={styles.toggle}>
                                            <input
                                                type="checkbox"
                                                id="enableAuditLog"
                                                checked={settings.enableAuditLog}
                                                onChange={(e) => handleChange('enableAuditLog', e.target.checked)}
                                            />
                                            <span className={styles.toggleSlider}></span>
                                        </label>
                                    </div>
                                </div>

                                <div className={styles.field}>
                                    <label htmlFor="dataRetentionDays">
                                        <Database className={styles.fieldIcon} />
                                        Data Retention Period (days)
                                    </label>
                                    <select
                                        id="dataRetentionDays"
                                        value={settings.dataRetentionDays}
                                        onChange={(e) => handleChange('dataRetentionDays', e.target.value)}
                                    >
                                        <option value="90">90 days</option>
                                        <option value="180">180 days</option>
                                        <option value="365">1 year</option>
                                        <option value="730">2 years</option>
                                    </select>
                                    <span className={styles.helpText}>
                                        How long to retain audit logs and historical data
                                    </span>
                                </div>

                                <div className={styles.field}>
                                    <label htmlFor="backupFrequency">
                                        <Database className={styles.fieldIcon} />
                                        Backup Frequency
                                    </label>
                                    <select
                                        id="backupFrequency"
                                        value={settings.backupFrequency}
                                        onChange={(e) => handleChange('backupFrequency', e.target.value)}
                                    >
                                        <option value="hourly">Hourly</option>
                                        <option value="daily">Daily</option>
                                        <option value="weekly">Weekly</option>
                                    </select>
                                    <span className={styles.helpText}>
                                        How often to create automated backups
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className={styles.section}>
                            <div className={styles.sectionHeader}>
                                <div className={styles.sectionHeaderContent}>
                                    <Zap className={styles.sectionIcon} />
                                    <div>
                                        <h2>Analytics & Monitoring</h2>
                                        <p>Configure analytics and error tracking</p>
                                    </div>
                                </div>
                            </div>
                            <div className={styles.sectionContent}>
                                <div className={styles.field}>
                                    <div className={styles.toggleField}>
                                        <div>
                                            <label htmlFor="enableAnalytics">Enable Analytics</label>
                                            <span className={styles.helpText}>
                                                Collect usage analytics and performance metrics
                                            </span>
                                        </div>
                                        <label className={styles.toggle}>
                                            <input
                                                type="checkbox"
                                                id="enableAnalytics"
                                                checked={settings.enableAnalytics}
                                                onChange={(e) => handleChange('enableAnalytics', e.target.checked)}
                                            />
                                            <span className={styles.toggleSlider}></span>
                                        </label>
                                    </div>
                                </div>

                                <div className={styles.field}>
                                    <div className={styles.toggleField}>
                                        <div>
                                            <label htmlFor="enableErrorTracking">Enable Error Tracking</label>
                                            <span className={styles.helpText}>
                                                Automatically track and report application errors
                                            </span>
                                        </div>
                                        <label className={styles.toggle}>
                                            <input
                                                type="checkbox"
                                                id="enableErrorTracking"
                                                checked={settings.enableErrorTracking}
                                                onChange={(e) => handleChange('enableErrorTracking', e.target.checked)}
                                            />
                                            <span className={styles.toggleSlider}></span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* Form Actions */}
                <div className={styles.actions}>
                    <button
                        type="button"
                        className={styles.cancelBtn}
                        onClick={() => {
                            fetchSettings();
                            setMessage(null);
                        }}
                        disabled={saving}
                    >
                        <RefreshCw className={styles.buttonIcon} />
                        Reset
                    </button>
                    <button
                        type="submit"
                        className={styles.saveBtn}
                        disabled={saving}
                    >
                        {saving ? (
                            <>
                                <RefreshCw className={`${styles.buttonIcon} ${styles.spinning}`} />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className={styles.buttonIcon} />
                                Save Changes
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
