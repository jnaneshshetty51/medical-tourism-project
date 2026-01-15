'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { User, Save, X } from 'lucide-react';
import { DashboardLayout, NavItem } from '@/components/layouts';
import styles from './page.module.css';

const doctorNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/doctor', icon: <User size={18} /> },
    { id: 'profile', label: 'Profile', href: '/doctor/profile', icon: <User size={18} /> },
];

export default function DoctorProfilePage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [profile, setProfile] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        preferredLanguage: '',
        photoUrl: '',
        title: '',
        specialization: '',
        subSpecialty: '',
        medicalDegree: '',
        university: '',
        graduationYear: '',
        licenseNumber: '',
        yearsExperience: '',
        bio: '',
        consultationFee: '',
        consultationCurrency: 'USD',
        acceptsNewPatients: true,
        certifications: [] as string[],
        memberships: [] as string[],
        treatmentTypes: [] as string[],
        languages: [] as string[],
    });

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    useEffect(() => {
        if (status === 'authenticated' && session?.user?.role === 'DOCTOR') {
            fetchProfile();
        }
    }, [status, session]);

    const fetchProfile = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/doctor/profile`, {
                credentials: 'include',
                headers: {
                    'Authorization': `Bearer ${(session as any)?.accessToken || ''}`,
                },
            });
            if (res.ok) {
                const data = await res.json();
                setProfile(data.profile);
                const doctor = data.profile.doctor;
                const user = data.profile.user;
                setFormData({
                    name: user.name || '',
                    phone: user.phone || '',
                    preferredLanguage: user.preferredLanguage || '',
                    photoUrl: doctor.photoUrl || '',
                    title: doctor.title || '',
                    specialization: doctor.specialization || '',
                    subSpecialty: doctor.subSpecialty || '',
                    medicalDegree: doctor.medicalDegree || '',
                    university: doctor.university || '',
                    graduationYear: doctor.graduationYear?.toString() || '',
                    licenseNumber: doctor.licenseNumber || '',
                    yearsExperience: doctor.yearsExperience?.toString() || '',
                    bio: doctor.bio || '',
                    consultationFee: doctor.consultationFee?.toString() || '',
                    consultationCurrency: doctor.consultationCurrency || 'USD',
                    acceptsNewPatients: doctor.acceptsNewPatients ?? true,
                    certifications: doctor.certifications ? JSON.parse(doctor.certifications) : [],
                    memberships: doctor.memberships ? JSON.parse(doctor.memberships) : [],
                    treatmentTypes: doctor.treatmentTypes ? JSON.parse(doctor.treatmentTypes) : [],
                    languages: doctor.languages ? JSON.parse(doctor.languages) : [],
                });
            } else {
                const errorData = await res.json();
                setError(errorData.error || 'Failed to load profile');
            }
        } catch (err) {
            console.error('Error fetching profile:', err);
            setError('An error occurred while loading profile');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setError(null);
        setSuccess(null);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/doctor/profile`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${(session as any)?.accessToken || ''}`,
                },
                credentials: 'include',
                body: JSON.stringify({
                    ...formData,
                    graduationYear: formData.graduationYear ? parseInt(formData.graduationYear) : undefined,
                    yearsExperience: formData.yearsExperience ? parseInt(formData.yearsExperience) : undefined,
                    consultationFee: formData.consultationFee ? parseFloat(formData.consultationFee) : undefined,
                }),
            });
            if (res.ok) {
                setSuccess('Profile updated successfully');
                setIsEditing(false);
                fetchProfile();
            } else {
                const errorData = await res.json();
                setError(errorData.error || 'Failed to update profile');
            }
        } catch (err) {
            setError('An error occurred while updating profile');
        } finally {
            setSaving(false);
        }
    };

    if (status === 'loading' || loading) {
        return (
            <DashboardLayout role="doctor" navItems={doctorNavItems} title="Profile">
                <div className={styles.loading}>Loading profile...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout role="doctor" navItems={doctorNavItems} title="Profile">
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2>Doctor Profile</h2>
                    {!isEditing ? (
                        <button onClick={() => setIsEditing(true)} className={styles.editButton}>
                            Edit Profile
                        </button>
                    ) : (
                        <div className={styles.actionButtons}>
                            <button onClick={() => setIsEditing(false)} className={styles.cancelButton}>
                                <X size={18} />
                                Cancel
                            </button>
                            <button onClick={handleSave} className={styles.saveButton} disabled={saving}>
                                <Save size={18} />
                                {saving ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    )}
                </div>

                {error && <div className={styles.error}>{error}</div>}
                {success && <div className={styles.success}>{success}</div>}

                {profile && (
                    <div className={styles.profileContent}>
                        {/* Basic Information */}
                        <div className={styles.section}>
                            <h3>Basic Information</h3>
                            <div className={styles.formGrid}>
                                <div className={styles.formGroup}>
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        disabled={!isEditing}
                                        className={styles.input}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Phone</label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        disabled={!isEditing}
                                        className={styles.input}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        value={profile.user.email}
                                        disabled
                                        className={styles.input}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Preferred Language</label>
                                    <select
                                        value={formData.preferredLanguage}
                                        onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value })}
                                        disabled={!isEditing}
                                        className={styles.input}
                                    >
                                        <option value="">Select language</option>
                                        <option value="en">English</option>
                                        <option value="es">Spanish</option>
                                        <option value="fr">French</option>
                                        <option value="ar">Arabic</option>
                                        <option value="hi">Hindi</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Professional Information */}
                        <div className={styles.section}>
                            <h3>Professional Information</h3>
                            <div className={styles.formGrid}>
                                <div className={styles.formGroup}>
                                    <label>Title</label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        disabled={!isEditing}
                                        placeholder="Dr., Prof., etc."
                                        className={styles.input}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Specialization *</label>
                                    <input
                                        type="text"
                                        value={formData.specialization}
                                        onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                                        disabled={!isEditing}
                                        required
                                        className={styles.input}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Sub-Specialty</label>
                                    <input
                                        type="text"
                                        value={formData.subSpecialty}
                                        onChange={(e) => setFormData({ ...formData, subSpecialty: e.target.value })}
                                        disabled={!isEditing}
                                        className={styles.input}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Medical Degree</label>
                                    <input
                                        type="text"
                                        value={formData.medicalDegree}
                                        onChange={(e) => setFormData({ ...formData, medicalDegree: e.target.value })}
                                        disabled={!isEditing}
                                        className={styles.input}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>University</label>
                                    <input
                                        type="text"
                                        value={formData.university}
                                        onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                                        disabled={!isEditing}
                                        className={styles.input}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Graduation Year</label>
                                    <input
                                        type="number"
                                        value={formData.graduationYear}
                                        onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                                        disabled={!isEditing}
                                        className={styles.input}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>License Number</label>
                                    <input
                                        type="text"
                                        value={formData.licenseNumber}
                                        onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                                        disabled={!isEditing}
                                        className={styles.input}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Years of Experience</label>
                                    <input
                                        type="number"
                                        value={formData.yearsExperience}
                                        onChange={(e) => setFormData({ ...formData, yearsExperience: e.target.value })}
                                        disabled={!isEditing}
                                        className={styles.input}
                                    />
                                </div>
                            </div>
                            <div className={styles.formGroup}>
                                <label>Bio</label>
                                <textarea
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    disabled={!isEditing}
                                    rows={4}
                                    className={styles.textarea}
                                />
                            </div>
                        </div>

                        {/* Hospital Information */}
                        {profile.doctor.hospital && (
                            <div className={styles.section}>
                                <h3>Hospital Affiliation</h3>
                                <div className={styles.infoRow}>
                                    <span className={styles.infoLabel}>Hospital:</span>
                                    <span className={styles.infoValue}>{profile.doctor.hospital.name}</span>
                                </div>
                                {profile.doctor.hospital.city && (
                                    <div className={styles.infoRow}>
                                        <span className={styles.infoLabel}>Location:</span>
                                        <span className={styles.infoValue}>{profile.doctor.hospital.city}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Consultation Information */}
                        <div className={styles.section}>
                            <h3>Consultation Information</h3>
                            <div className={styles.formGrid}>
                                <div className={styles.formGroup}>
                                    <label>Consultation Fee</label>
                                    <input
                                        type="number"
                                        value={formData.consultationFee}
                                        onChange={(e) => setFormData({ ...formData, consultationFee: e.target.value })}
                                        disabled={!isEditing}
                                        className={styles.input}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Currency</label>
                                    <select
                                        value={formData.consultationCurrency}
                                        onChange={(e) => setFormData({ ...formData, consultationCurrency: e.target.value })}
                                        disabled={!isEditing}
                                        className={styles.input}
                                    >
                                        <option value="USD">USD</option>
                                        <option value="EUR">EUR</option>
                                        <option value="GBP">GBP</option>
                                        <option value="INR">INR</option>
                                    </select>
                                </div>
                            </div>
                            <div className={styles.checkboxGroup}>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={formData.acceptsNewPatients}
                                        onChange={(e) => setFormData({ ...formData, acceptsNewPatients: e.target.checked })}
                                        disabled={!isEditing}
                                    />
                                    <span>Accepts New Patients</span>
                                </label>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
