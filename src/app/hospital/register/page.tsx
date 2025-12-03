'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, User, Building2, Phone, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function HospitalRegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        hospitalName: '',
        hospitalCity: '',
        hospitalWebsite: '',
        hospitalAddress: '',
        role: 'COORDINATOR',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        if (password.length < 8) {
            setError('Password must be at least 8 characters long');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/hospital/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (res.ok) {
                setSuccess(true);
                // Redirect after 3 seconds
                setTimeout(() => {
                    router.push('/login?hospitalRegistered=true');
                }, 3000);
            } else {
                setError(data.message || data.error || 'Registration failed');
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const { name, email, password, confirmPassword, phone, hospitalName, hospitalCity, hospitalWebsite, hospitalAddress, role } = formData;

    if (success) {
        return (
            <div className="container section" style={{ maxWidth: '600px', marginTop: '2rem' }}>
                <div style={{
                    border: '1px solid #10b981',
                    borderRadius: 'var(--radius-lg)',
                    padding: '2.5rem',
                    background: 'white',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
                }}>
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <CheckCircle2 size={64} style={{ color: '#10b981', marginBottom: '1rem' }} />
                        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: '#10b981' }}>
                            Registration Submitted!
                        </h1>
                        <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>
                            Your hospital registration request has been submitted successfully.
                        </p>
                    </div>
                    <div style={{
                        background: '#f0fdf4',
                        border: '1px solid #86efac',
                        borderRadius: 'var(--radius)',
                        padding: '1.5rem',
                        marginBottom: '2rem'
                    }}>
                        <h3 style={{ marginBottom: '1rem', color: '#166534' }}>What happens next?</h3>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            <li style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'start' }}>
                                <span style={{ marginRight: '0.5rem', color: '#10b981' }}>✓</span>
                                <span>We've sent a verification email to <strong>{email}</strong></span>
                            </li>
                            <li style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'start' }}>
                                <span style={{ marginRight: '0.5rem', color: '#10b981' }}>✓</span>
                                <span>Our admin team will review your registration</span>
                            </li>
                            <li style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'start' }}>
                                <span style={{ marginRight: '0.5rem', color: '#10b981' }}>✓</span>
                                <span>You'll receive an approval email once verified</span>
                            </li>
                            <li style={{ display: 'flex', alignItems: 'start' }}>
                                <span style={{ marginRight: '0.5rem', color: '#10b981' }}>✓</span>
                                <span>You can then log in to access the hospital portal</span>
                            </li>
                        </ul>
                    </div>
                    <p style={{ textAlign: 'center', color: '#6b7280' }}>
                        Redirecting to login page in a few seconds...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="container section" style={{ maxWidth: '600px', marginTop: '2rem' }}>
            <div style={{
                border: '1px solid var(--color-gray-200)',
                borderRadius: 'var(--radius-lg)',
                padding: '2.5rem',
                background: 'white',
                boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <Building2 size={48} style={{ color: 'var(--color-primary)', marginBottom: '1rem' }} />
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--color-primary)' }}>
                        Hospital Partner Registration
                    </h1>
                    <p style={{ color: 'var(--color-gray-500)' }}>
                        Join AstraVeda Global Care as a hospital partner
                    </p>
                </div>

                {error && (
                    <div style={{
                        background: '#fee2e2',
                        color: '#b91c1c',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius)',
                        marginBottom: '1.5rem',
                        fontSize: '0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {/* Personal Information */}
                    <div>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#374151' }}>
                            Personal Information
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                                    <User size={16} />
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-gray-300)',
                                        borderRadius: 'var(--radius)',
                                        fontSize: '1rem'
                                    }}
                                    placeholder="John Doe"
                                />
                            </div>

                            <div>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                                    <Mail size={16} />
                                    Email Address *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-gray-300)',
                                        borderRadius: 'var(--radius)',
                                        fontSize: '1rem'
                                    }}
                                    placeholder="john@hospital.com"
                                />
                            </div>

                            <div>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                                    <Phone size={16} />
                                    Phone Number *
                                </label>
                                <input
                                    type="tel"
                                    required
                                    value={phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-gray-300)',
                                        borderRadius: 'var(--radius)',
                                        fontSize: '1rem'
                                    }}
                                    placeholder="+1 234 567 8900"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Hospital Information */}
                    <div>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#374151' }}>
                            Hospital Information
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                                    <Building2 size={16} />
                                    Hospital Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={hospitalName}
                                    onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-gray-300)',
                                        borderRadius: 'var(--radius)',
                                        fontSize: '1rem'
                                    }}
                                    placeholder="ABC Medical Center"
                                />
                            </div>

                            <div>
                                <label style={{ marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500', display: 'block' }}>
                                    Hospital City *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={hospitalCity}
                                    onChange={(e) => setFormData({ ...formData, hospitalCity: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-gray-300)',
                                        borderRadius: 'var(--radius)',
                                        fontSize: '1rem'
                                    }}
                                    placeholder="Mumbai, India"
                                />
                            </div>

                            <div>
                                <label style={{ marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500', display: 'block' }}>
                                    Hospital Address
                                </label>
                                <textarea
                                    value={hospitalAddress}
                                    onChange={(e) => setFormData({ ...formData, hospitalAddress: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-gray-300)',
                                        borderRadius: 'var(--radius)',
                                        fontSize: '1rem',
                                        minHeight: '80px',
                                        resize: 'vertical'
                                    }}
                                    placeholder="Full address of the hospital"
                                />
                            </div>

                            <div>
                                <label style={{ marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500', display: 'block' }}>
                                    Hospital Website
                                </label>
                                <input
                                    type="url"
                                    value={hospitalWebsite}
                                    onChange={(e) => setFormData({ ...formData, hospitalWebsite: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-gray-300)',
                                        borderRadius: 'var(--radius)',
                                        fontSize: '1rem'
                                    }}
                                    placeholder="https://www.hospital.com"
                                />
                            </div>

                            <div>
                                <label style={{ marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500', display: 'block' }}>
                                    Your Role at Hospital *
                                </label>
                                <select
                                    required
                                    value={role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-gray-300)',
                                        borderRadius: 'var(--radius)',
                                        fontSize: '1rem'
                                    }}
                                >
                                    <option value="COORDINATOR">Coordinator</option>
                                    <option value="BILLING">Billing Manager</option>
                                    <option value="LIAISON">Patient Liaison</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Account Security */}
                    <div>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#374151' }}>
                            Account Security
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                                    <Lock size={16} />
                                    Password *
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-gray-300)',
                                        borderRadius: 'var(--radius)',
                                        fontSize: '1rem'
                                    }}
                                    placeholder="Minimum 8 characters"
                                    minLength={8}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                                    <Lock size={16} />
                                    Confirm Password *
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-gray-300)',
                                        borderRadius: 'var(--radius)',
                                        fontSize: '1rem'
                                    }}
                                    placeholder="Re-enter your password"
                                />
                            </div>
                        </div>
                    </div>

                    <div style={{
                        background: '#f0f9ff',
                        border: '1px solid #bae6fd',
                        borderRadius: 'var(--radius)',
                        padding: '1rem',
                        fontSize: '0.9rem',
                        color: '#0c4a6e'
                    }}>
                        <p style={{ margin: 0 }}>
                            <strong>Note:</strong> Your registration will be reviewed by our admin team. 
                            You'll receive an email once your account is approved and ready to use.
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '0.875rem',
                            background: loading ? '#9ca3af' : 'var(--color-primary)',
                            color: 'white',
                            border: 'none',
                            borderRadius: 'var(--radius)',
                            fontSize: '1rem',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            transition: 'background 0.2s'
                        }}
                    >
                        {loading ? 'Submitting...' : 'Submit Registration Request'}
                    </button>

                    <p style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-gray-500)' }}>
                        Already have an account?{' '}
                        <Link href="/login" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>
                            Sign in
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

