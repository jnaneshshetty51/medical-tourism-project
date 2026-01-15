'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { User, Phone, MapPin, Calendar, Users, ArrowRight, ArrowLeft } from 'lucide-react';

export default function CompleteProfilePage() {
    const router = useRouter();
    const { data: session, update } = useSession();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        phone: '',
        dateOfBirth: '',
        gender: '',
        country: '',
        city: '',
        address: '',
        medicalConcern: '',
        budget: '',
        destination: '',
        emergencyContact: '',
        emergencyPhone: '',
    });

    useEffect(() => {
        // Redirect if not authenticated
        if (!session) {
            router.push('/login');
        }
    }, [session, router]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError('');
    };

    const validateStep = (stepNumber: number): boolean => {
        if (stepNumber === 1) {
            if (!formData.phone || !formData.dateOfBirth || !formData.gender || !formData.country) {
                setError('Please fill in all required fields');
                return false;
            }
        }
        if (stepNumber === 2) {
            if (!formData.medicalConcern || !formData.budget || !formData.destination) {
                setError('Please fill in your medical requirements');
                return false;
            }
        }
        return true;
    };

    const handleNext = () => {
        if (validateStep(step)) {
            setStep(step + 1);
        }
    };

    const handleBack = () => {
        setStep(step - 1);
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/patient/complete-profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (res.ok) {
                // Update session
                await update();
                router.push('/patient/dashboard');
            } else {
                setError(data.message || 'Failed to save profile');
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!session) {
        return null;
    }

    return (
        <div className="container section" style={{ maxWidth: '700px', marginTop: '2rem' }}>
            <div style={{
                border: '1px solid var(--color-gray-200)',
                borderRadius: 'var(--radius-lg)',
                padding: '2.5rem',
                background: 'white',
                boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--color-primary)' }}>
                        Complete Your Profile
                    </h1>
                    <p style={{ color: 'var(--color-gray-500)' }}>
                        Help us personalize your experience by completing your profile
                    </p>
                </div>

                {/* Progress Indicator */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '2px', background: 'var(--color-gray-200)', zIndex: 0 }}></div>
                    {[1, 2, 3].map((s) => (
                        <div key={s} style={{ position: 'relative', zIndex: 1, background: 'white', padding: '0 1rem' }}>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                background: step >= s ? 'var(--color-primary)' : 'var(--color-gray-200)',
                                color: step >= s ? 'white' : 'var(--color-gray-500)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 'bold',
                                margin: '0 auto 0.5rem'
                            }}>
                                {s}
                            </div>
                            <div style={{ fontSize: '0.875rem', color: step >= s ? 'var(--color-primary)' : 'var(--color-gray-500)', fontWeight: step >= s ? 600 : 400 }}>
                                {s === 1 ? 'Personal Info' : s === 2 ? 'Medical Needs' : 'Emergency Contact'}
                            </div>
                        </div>
                    ))}
                </div>

                {error && (
                    <div style={{
                        background: '#fee2e2',
                        color: '#b91c1c',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius)',
                        marginBottom: '1.5rem',
                        fontSize: '0.9rem',
                        textAlign: 'center'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {step === 1 && (
                        <div style={{ animation: 'fadeIn 0.3s' }}>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--color-gray-900)' }}>
                                Personal Information
                            </h2>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                                    <Phone size={18} style={{ color: 'var(--color-gray-500)' }} />
                                    Phone Number *
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    required
                                    className="input"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                    placeholder="+1 234 567 8900"
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                                    <Calendar size={18} style={{ color: 'var(--color-gray-500)' }} />
                                    Date of Birth *
                                </label>
                                <input
                                    type="date"
                                    name="dateOfBirth"
                                    value={formData.dateOfBirth}
                                    onChange={handleChange}
                                    required
                                    max={new Date().toISOString().split('T')[0]}
                                    className="input"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                                    <User size={18} style={{ color: 'var(--color-gray-500)' }} />
                                    Gender *
                                </label>
                                <select
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                    required
                                    className="input"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                >
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                    <option value="Prefer not to say">Prefer not to say</option>
                                </select>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                                    <MapPin size={18} style={{ color: 'var(--color-gray-500)' }} />
                                    Country *
                                </label>
                                <input
                                    type="text"
                                    name="country"
                                    value={formData.country}
                                    onChange={handleChange}
                                    required
                                    className="input"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                    placeholder="e.g. USA, UK, Canada"
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ marginBottom: '0.5rem', fontWeight: 500, display: 'block' }}>
                                    City (Optional)
                                </label>
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    className="input"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                    placeholder="Your city"
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ marginBottom: '0.5rem', fontWeight: 500, display: 'block' }}>
                                    Address (Optional)
                                </label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    rows={3}
                                    className="input"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)', resize: 'vertical' }}
                                    placeholder="Your address"
                                />
                            </div>
                        </div>
                    )}



                    {step === 2 && (
                        <div style={{ animation: 'fadeIn 0.3s' }}>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--color-gray-900)' }}>
                                Medical Requirements
                            </h2>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                                    <span style={{ fontSize: '1.2rem' }}>🏥</span>
                                    Primary Medical Concern *
                                </label>
                                <select
                                    name="medicalConcern"
                                    value={formData.medicalConcern}
                                    onChange={handleChange}
                                    required
                                    className="input"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                >
                                    <option value="">Select Concern</option>
                                    <option value="Cardiac Care">Heart & Cardiac Care</option>
                                    <option value="Cancer Treatment">Cancer Treatment</option>
                                    <option value="Orthopedic Surgery">Orthopedic Surgery</option>
                                    <option value="Cosmetic Surgery">Cosmetic Surgery</option>
                                    <option value="Dental Care">Dental Care</option>
                                    <option value="Fertility">IVF & Fertility</option>
                                    <option value="Neurology">Neurology & Brain</option>
                                    <option value="Organ Transplant">Organ Transplant</option>
                                    <option value="Wellness">Wellness & Ayurveda</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                                    <span style={{ fontSize: '1.2rem' }}>💰</span>
                                    Budget Range (USD) *
                                </label>
                                <select
                                    name="budget"
                                    value={formData.budget}
                                    onChange={handleChange}
                                    required
                                    className="input"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                >
                                    <option value="">Select Budget Range</option>
                                    <option value="LOW">Under $5,000</option>
                                    <option value="MEDIUM">$5,000 - $20,000</option>
                                    <option value="HIGH">Above $20,000</option>
                                    <option value="Flexible">Thinking / Flexible</option>
                                </select>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                                    <span style={{ fontSize: '1.2rem' }}>🌍</span>
                                    Preferred Destination *
                                </label>
                                <select
                                    name="destination"
                                    value={formData.destination}
                                    onChange={handleChange}
                                    required
                                    className="input"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                >
                                    <option value="">Select Destination</option>
                                    <option value="India">India</option>
                                    <option value="Thailand">Thailand</option>
                                    <option value="Turkey">Turkey</option>
                                    <option value="Malaysia">Malaysia</option>
                                    <option value="Undecided">Undecided / Need Advice</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div style={{ animation: 'fadeIn 0.3s' }}>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--color-gray-900)' }}>
                                Emergency Contact
                            </h2>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                                    <Users size={18} style={{ color: 'var(--color-gray-500)' }} />
                                    Emergency Contact Name (Optional)
                                </label>
                                <input
                                    type="text"
                                    name="emergencyContact"
                                    value={formData.emergencyContact}
                                    onChange={handleChange}
                                    className="input"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                    placeholder="Full name"
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                                    <Phone size={18} style={{ color: 'var(--color-gray-500)' }} />
                                    Emergency Contact Phone (Optional)
                                </label>
                                <input
                                    type="tel"
                                    name="emergencyPhone"
                                    value={formData.emergencyPhone}
                                    onChange={handleChange}
                                    className="input"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                    placeholder="+1 234 567 8900"
                                />
                            </div>

                            <div style={{
                                background: 'var(--color-gray-50)',
                                padding: '1rem',
                                borderRadius: 'var(--radius)',
                                marginTop: '2rem'
                            }}>
                                <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-600)', lineHeight: '1.6' }}>
                                    <strong>Note:</strong> Emergency contact information helps us reach someone on your behalf in case of medical emergencies. This information is kept confidential and only used when necessary.
                                </p>
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--color-gray-200)' }}>
                        {step > 1 ? (
                            <button
                                type="button"
                                onClick={handleBack}
                                className="btn"
                                style={{ border: '1px solid var(--color-gray-300)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                disabled={loading}
                            >
                                <ArrowLeft size={18} />
                                Back
                            </button>
                        ) : (
                            <div></div>
                        )}

                        {step < 3 ? (
                            <button
                                type="button"
                                onClick={handleNext}
                                className="btn btn-primary"
                                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            >
                                Next
                                <ArrowRight size={18} />
                            </button>
                        ) : (
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn btn-primary"
                                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            >
                                {loading ? 'Saving...' : 'Complete Profile'}
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
}

