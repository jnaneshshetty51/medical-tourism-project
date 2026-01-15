'use client';

import { useState } from 'react';
import { LayoutDashboard, Users, Briefcase, FileText, UserCog, Calendar, FolderOpen, DollarSign, BarChart3, Settings, Bell, Shield, Globe, Mail, Save } from 'lucide-react';
import { DashboardLayout, NavItem } from '@/components/layouts';
import styles from './page.module.css';

const hospitalNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/hospital/dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'leads', label: 'Leads', href: '/hospital/leads', icon: <Users size={18} /> },
    { id: 'cases', label: 'Cases', href: '/hospital/cases', icon: <Briefcase size={18} /> },
    { id: 'quotes', label: 'Quotes', href: '/hospital/quotes', icon: <FileText size={18} /> },
    { id: 'doctors', label: 'Doctors', href: '/hospital/doctors', icon: <UserCog size={18} /> },
    { id: 'schedule', label: 'Schedule', href: '/hospital/schedule', icon: <Calendar size={18} /> },
    { id: 'documents', label: 'Documents', href: '/hospital/documents', icon: <FolderOpen size={18} /> },
    { id: 'finance', label: 'Finance', href: '/hospital/finance', icon: <DollarSign size={18} /> },
    { id: 'analytics', label: 'Analytics', href: '/hospital/analytics', icon: <BarChart3 size={18} /> },
    { id: 'settings', label: 'Settings', href: '/hospital/settings', icon: <Settings size={18} /> },
];

export default function HospitalSettingsPage() {
    const [activeTab, setActiveTab] = useState('general');
    const [settings, setSettings] = useState({
        hospitalName: 'Manipal Hospital',
        email: 'admin@manipalhospital.com',
        phone: '+91 80-2502-4444',
        address: 'HAL Old Airport Road, Bengaluru, Karnataka 560017',
        timezone: 'Asia/Kolkata',
        currency: 'INR',
        emailNotifications: true,
        smsNotifications: true,
        leadAlerts: true,
        quoteReminders: true,
        slaWarnings: true,
        twoFactorAuth: false,
        sessionTimeout: 30,
    });

    const tabs = [
        { id: 'general', label: 'General', icon: <Globe size={18} /> },
        { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
        { id: 'security', label: 'Security', icon: <Shield size={18} /> },
        { id: 'integrations', label: 'Integrations', icon: <Mail size={18} /> },
    ];

    return (
        <DashboardLayout role="hospital" navItems={hospitalNavItems} title="Settings">
            <div className={styles.container}>
                <div className={styles.header}>
                    <div><h2>Hospital Settings</h2><p>Manage your hospital configuration</p></div>
                </div>

                <div className={styles.settingsLayout}>
                    <div className={styles.tabList}>
                        {tabs.map((tab) => (
                            <button key={tab.id} className={`${styles.tabBtn} ${activeTab === tab.id ? styles.tabBtnActive : ''}`} onClick={() => setActiveTab(tab.id)}>
                                {tab.icon}<span>{tab.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className={styles.tabContent}>
                        {activeTab === 'general' && (
                            <div className={styles.section}>
                                <h3>Hospital Information</h3>
                                <div className={styles.formGrid}>
                                    <div className={styles.formGroup}>
                                        <label>Hospital Name</label>
                                        <input type="text" value={settings.hospitalName} onChange={(e) => setSettings({ ...settings, hospitalName: e.target.value })} />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>Email</label>
                                        <input type="email" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>Phone</label>
                                        <input type="tel" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>Timezone</label>
                                        <select value={settings.timezone} onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}>
                                            <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                                            <option value="UTC">UTC</option>
                                            <option value="America/New_York">America/New_York (EST)</option>
                                        </select>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>Currency</label>
                                        <select value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })}>
                                            <option value="INR">INR (₹)</option>
                                            <option value="USD">USD ($)</option>
                                            <option value="EUR">EUR (€)</option>
                                        </select>
                                    </div>
                                    <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                                        <label>Address</label>
                                        <textarea value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'notifications' && (
                            <div className={styles.section}>
                                <h3>Notification Preferences</h3>
                                <div className={styles.toggleList}>
                                    <div className={styles.toggleItem}>
                                        <div><h4>Email Notifications</h4><p>Receive updates via email</p></div>
                                        <label className={styles.toggle}><input type="checkbox" checked={settings.emailNotifications} onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })} /><span /></label>
                                    </div>
                                    <div className={styles.toggleItem}>
                                        <div><h4>SMS Notifications</h4><p>Receive SMS alerts for urgent matters</p></div>
                                        <label className={styles.toggle}><input type="checkbox" checked={settings.smsNotifications} onChange={(e) => setSettings({ ...settings, smsNotifications: e.target.checked })} /><span /></label>
                                    </div>
                                    <div className={styles.toggleItem}>
                                        <div><h4>New Lead Alerts</h4><p>Get notified when new leads arrive</p></div>
                                        <label className={styles.toggle}><input type="checkbox" checked={settings.leadAlerts} onChange={(e) => setSettings({ ...settings, leadAlerts: e.target.checked })} /><span /></label>
                                    </div>
                                    <div className={styles.toggleItem}>
                                        <div><h4>Quote Reminders</h4><p>Reminders for expiring quotes</p></div>
                                        <label className={styles.toggle}><input type="checkbox" checked={settings.quoteReminders} onChange={(e) => setSettings({ ...settings, quoteReminders: e.target.checked })} /><span /></label>
                                    </div>
                                    <div className={styles.toggleItem}>
                                        <div><h4>SLA Warnings</h4><p>Alerts when SLA deadlines approach</p></div>
                                        <label className={styles.toggle}><input type="checkbox" checked={settings.slaWarnings} onChange={(e) => setSettings({ ...settings, slaWarnings: e.target.checked })} /><span /></label>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div className={styles.section}>
                                <h3>Security Settings</h3>
                                <div className={styles.toggleList}>
                                    <div className={styles.toggleItem}>
                                        <div><h4>Two-Factor Authentication</h4><p>Add an extra layer of security</p></div>
                                        <label className={styles.toggle}><input type="checkbox" checked={settings.twoFactorAuth} onChange={(e) => setSettings({ ...settings, twoFactorAuth: e.target.checked })} /><span /></label>
                                    </div>
                                </div>
                                <div className={styles.formGrid}>
                                    <div className={styles.formGroup}>
                                        <label>Session Timeout (minutes)</label>
                                        <input type="number" value={settings.sessionTimeout} onChange={(e) => setSettings({ ...settings, sessionTimeout: parseInt(e.target.value) })} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'integrations' && (
                            <div className={styles.section}>
                                <h3>Integrations</h3>
                                <div className={styles.integrationList}>
                                    <div className={styles.integrationCard}><div className={styles.integrationIcon}>📧</div><div><h4>Email Service</h4><p>Connected to SMTP</p></div><span className={styles.connected}>Connected</span></div>
                                    <div className={styles.integrationCard}><div className={styles.integrationIcon}>📱</div><div><h4>SMS Gateway</h4><p>MSG91 Integration</p></div><span className={styles.connected}>Connected</span></div>
                                    <div className={styles.integrationCard}><div className={styles.integrationIcon}>💳</div><div><h4>Payment Gateway</h4><p>Razorpay</p></div><span className={styles.connected}>Connected</span></div>
                                    <div className={styles.integrationCard}><div className={styles.integrationIcon}>📊</div><div><h4>Analytics</h4><p>Google Analytics</p></div><span className={styles.notConnected}>Not Connected</span></div>
                                </div>
                            </div>
                        )}

                        <div className={styles.actions}>
                            <button className={styles.saveBtn}><Save size={18} />Save Changes</button>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
