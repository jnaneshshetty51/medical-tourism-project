'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Shield, Smartphone, CheckCircle2, XCircle } from 'lucide-react';

export default function SecuritySettingsPage() {
    const { data: session } = useSession();
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        // Fetch current 2FA status
        fetch('/api/user/two-factor/status')
            .then(res => res.json())
            .then(data => {
                if (data.enabled) {
                    setTwoFactorEnabled(true);
                }
            })
            .catch(err => console.error('Error fetching 2FA status:', err));
    }, []);

    const handleToggle2FA = async () => {
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            if (twoFactorEnabled) {
                // Disable 2FA
                const res = await fetch('/api/user/two-factor/disable', {
                    method: 'POST',
                });
                const data = await res.json();
                if (res.ok) {
                    setTwoFactorEnabled(false);
                    setSuccess('Two-factor authentication disabled successfully');
                } else {
                    setError(data.message || 'Failed to disable 2FA');
                }
            } else {
                // Enable 2FA - redirect to setup page
                window.location.href = '/settings/security/setup-2fa';
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container section" style={{ maxWidth: '800px', marginTop: '2rem' }}>
            <div style={{
                border: '1px solid var(--color-gray-200)',
                borderRadius: 'var(--radius-lg)',
                padding: '2.5rem',
                background: 'white',
                boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
            }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--color-primary)' }}>
                    Security Settings
                </h1>
                <p style={{ color: 'var(--color-gray-500)', marginBottom: '2rem' }}>
                    Manage your account security settings
                </p>

                {error && (
                    <div style={{
                        background: '#fee2e2',
                        color: '#b91c1c',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius)',
                        marginBottom: '1.5rem',
                        fontSize: '0.9rem'
                    }}>
                        {error}
                    </div>
                )}

                {success && (
                    <div style={{
                        background: '#d1fae5',
                        color: '#065f46',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius)',
                        marginBottom: '1.5rem',
                        fontSize: '0.9rem'
                    }}>
                        {success}
                    </div>
                )}

                {/* Two-Factor Authentication Section */}
                <div style={{
                    border: '1px solid var(--color-gray-200)',
                    borderRadius: 'var(--radius)',
                    padding: '1.5rem',
                    marginBottom: '2rem'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '50%',
                                background: twoFactorEnabled ? '#d1fae5' : 'var(--color-gray-100)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Shield size={24} style={{ color: twoFactorEnabled ? '#10b981' : 'var(--color-gray-500)' }} />
                            </div>
                            <div>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                                    Two-Factor Authentication
                                </h3>
                                <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-500)' }}>
                                    {twoFactorEnabled ? 'Enabled' : 'Add an extra layer of security to your account'}
                                </p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            {twoFactorEnabled ? (
                                <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                                    <CheckCircle2 size={18} />
                                    Active
                                </span>
                            ) : (
                                <span style={{ color: 'var(--color-gray-500)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                                    <XCircle size={18} />
                                    Inactive
                                </span>
                            )}
                            <button
                                onClick={handleToggle2FA}
                                disabled={loading}
                                className={twoFactorEnabled ? 'btn' : 'btn btn-primary'}
                                style={{
                                    border: twoFactorEnabled ? '1px solid var(--color-gray-300)' : 'none',
                                    background: twoFactorEnabled ? 'white' : undefined
                                }}
                            >
                                {loading ? 'Processing...' : twoFactorEnabled ? 'Disable' : 'Enable'}
                            </button>
                        </div>
                    </div>

                    {twoFactorEnabled && (
                        <div style={{
                            background: 'var(--color-gray-50)',
                            padding: '1rem',
                            borderRadius: 'var(--radius)',
                            marginTop: '1rem'
                        }}>
                            <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-600)' }}>
                                <strong>Security Status:</strong> Your account is protected with two-factor authentication. 
                                You'll need to enter a code from your authenticator app when signing in.
                            </p>
                        </div>
                    )}
                </div>

                {/* Password Section */}
                <div style={{
                    border: '1px solid var(--color-gray-200)',
                    borderRadius: 'var(--radius)',
                    padding: '1.5rem'
                }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                        Password
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-500)', marginBottom: '1rem' }}>
                        Change your password to keep your account secure
                    </p>
                    <a href="/settings/change-password" className="btn btn-outline">
                        Change Password
                    </a>
                </div>
            </div>
        </div>
    );
}

