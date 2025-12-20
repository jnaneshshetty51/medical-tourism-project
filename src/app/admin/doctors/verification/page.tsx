'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import styles from './verification.module.css';

interface Doctor {
    id: string;
    name: string;
    email?: string;
    specialization: string;
    medicalDegree: string;
    licenseNumber?: string;
    yearsExperience?: number;
    verificationStatus: string;
    isVerified: boolean;
    verificationNotes?: string;
    hospital: {
        id: string;
        name: string;
        city: string;
    };
    verification?: {
        status: string;
        credentialScore?: number;
        medicalDegreeVerified: boolean;
        licenseVerified: boolean;
        specializationVerified: boolean;
        certificationsVerified: boolean;
        experienceVerified: boolean;
        backgroundCheckCompleted: boolean;
        malpracticeInsuranceVerified: boolean;
        reviewNotes?: string;
    };
}

export default function DoctorVerificationPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('PENDING');
    const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
    const [showVerificationForm, setShowVerificationForm] = useState(false);
    const [verificationData, setVerificationData] = useState({
        medicalDegreeVerified: false,
        licenseVerified: false,
        licenseNumber: '',
        licenseIssuingAuthority: '',
        licenseExpiryDate: '',
        specializationVerified: false,
        certificationsVerified: false,
        experienceVerified: false,
        backgroundCheckCompleted: false,
        malpracticeInsuranceVerified: false,
        reviewNotes: '',
    });
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }
        fetchDoctors();
    }, [status, filter, router]);

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/admin/doctors/verification?status=${filter}`);
            const data = await res.json();
            if (res.ok) {
                setDoctors(data.doctors || []);
            }
        } catch (error) {
            console.error('Error fetching doctors:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStartVerification = (doctor: Doctor) => {
        setSelectedDoctor(doctor);
        if (doctor.verification) {
            setVerificationData({
                medicalDegreeVerified: doctor.verification.medicalDegreeVerified,
                licenseVerified: doctor.verification.licenseVerified,
                licenseNumber: '',
                licenseIssuingAuthority: '',
                licenseExpiryDate: '',
                specializationVerified: doctor.verification.specializationVerified,
                certificationsVerified: doctor.verification.certificationsVerified,
                experienceVerified: doctor.verification.experienceVerified,
                backgroundCheckCompleted: doctor.verification.backgroundCheckCompleted,
                malpracticeInsuranceVerified: doctor.verification.malpracticeInsuranceVerified,
                reviewNotes: doctor.verification.reviewNotes || '',
            });
        }
        setShowVerificationForm(true);
    };

    const handleSaveVerification = async () => {
        if (!selectedDoctor) return;

        try {
            setActionLoading('saving');
            const res = await fetch('/api/admin/doctors/verification', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    doctorId: selectedDoctor.id,
                    ...verificationData,
                }),
            });

            if (res.ok) {
                alert('Verification details saved. You can now approve or reject.');
                setShowVerificationForm(false);
                fetchDoctors();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to save verification');
            }
        } catch (error) {
            console.error('Error saving verification:', error);
            alert('Failed to save verification');
        } finally {
            setActionLoading(null);
        }
    };

    const handleApprove = async (doctorId: string) => {
        if (!confirm('Approve this doctor? They will become assignable to cases.')) return;

        try {
            setActionLoading(doctorId);
            const res = await fetch(`/api/admin/doctors/${doctorId}/verify`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'APPROVE' }),
            });

            if (res.ok) {
                alert('Doctor approved successfully');
                fetchDoctors();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to approve doctor');
            }
        } catch (error) {
            console.error('Error approving doctor:', error);
            alert('Failed to approve doctor');
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (doctorId: string) => {
        const reason = prompt('Enter rejection reason:');
        if (!reason) return;

        try {
            setActionLoading(doctorId);
            const res = await fetch(`/api/admin/doctors/${doctorId}/verify`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'REJECT', rejectionReason: reason }),
            });

            if (res.ok) {
                alert('Doctor rejected');
                fetchDoctors();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to reject doctor');
            }
        } catch (error) {
            console.error('Error rejecting doctor:', error);
            alert('Failed to reject doctor');
        } finally {
            setActionLoading(null);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'VERIFIED':
                return '#10b981';
            case 'UNDER_REVIEW':
                return '#f59e0b';
            case 'REJECTED':
                return '#ef4444';
            case 'REVISION_REQUESTED':
                return '#8b5cf6';
            default:
                return '#6b7280';
        }
    };

    if (status === 'loading' || loading) {
        return <div className={styles.loading}>Loading...</div>;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Doctor Verification & Credential Review</h1>
                <p className={styles.subtitle}>
                    Verify doctor credentials, licenses, and specialization before they can be assigned to cases
                </p>
            </div>

            <div className={styles.filters}>
                {['PENDING', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED', 'REVISION_REQUESTED'].map((status) => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`${styles.filterBtn} ${filter === status ? styles.active : ''}`}
                    >
                        {status.replace(/_/g, ' ')}
                    </button>
                ))}
            </div>

            {showVerificationForm && selectedDoctor && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <div className={styles.modalHeader}>
                            <h2>Verify Doctor: {selectedDoctor.name}</h2>
                            <button onClick={() => setShowVerificationForm(false)}>×</button>
                        </div>
                        <div className={styles.verificationForm}>
                            <div className={styles.formSection}>
                                <h3>Credential Verification</h3>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={verificationData.medicalDegreeVerified}
                                        onChange={(e) => setVerificationData({ ...verificationData, medicalDegreeVerified: e.target.checked })}
                                    />
                                    Medical Degree Verified ({selectedDoctor.medicalDegree})
                                </label>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={verificationData.licenseVerified}
                                        onChange={(e) => setVerificationData({ ...verificationData, licenseVerified: e.target.checked })}
                                    />
                                    Medical License Verified
                                </label>
                                {verificationData.licenseVerified && (
                                    <>
                                        <input
                                            type="text"
                                            placeholder="License Number"
                                            value={verificationData.licenseNumber}
                                            onChange={(e) => setVerificationData({ ...verificationData, licenseNumber: e.target.value })}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Issuing Authority"
                                            value={verificationData.licenseIssuingAuthority}
                                            onChange={(e) => setVerificationData({ ...verificationData, licenseIssuingAuthority: e.target.value })}
                                        />
                                        <input
                                            type="date"
                                            placeholder="License Expiry Date"
                                            value={verificationData.licenseExpiryDate}
                                            onChange={(e) => setVerificationData({ ...verificationData, licenseExpiryDate: e.target.value })}
                                        />
                                    </>
                                )}
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={verificationData.specializationVerified}
                                        onChange={(e) => setVerificationData({ ...verificationData, specializationVerified: e.target.checked })}
                                    />
                                    Specialization Verified ({selectedDoctor.specialization})
                                </label>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={verificationData.certificationsVerified}
                                        onChange={(e) => setVerificationData({ ...verificationData, certificationsVerified: e.target.checked })}
                                    />
                                    Certifications Verified
                                </label>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={verificationData.experienceVerified}
                                        onChange={(e) => setVerificationData({ ...verificationData, experienceVerified: e.target.checked })}
                                    />
                                    Experience Verified ({selectedDoctor.yearsExperience || 'N/A'} years)
                                </label>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={verificationData.backgroundCheckCompleted}
                                        onChange={(e) => setVerificationData({ ...verificationData, backgroundCheckCompleted: e.target.checked })}
                                    />
                                    Background Check Completed
                                </label>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={verificationData.malpracticeInsuranceVerified}
                                        onChange={(e) => setVerificationData({ ...verificationData, malpracticeInsuranceVerified: e.target.checked })}
                                    />
                                    Malpractice Insurance Verified
                                </label>
                            </div>
                            <div className={styles.formSection}>
                                <h3>Review Notes</h3>
                                <textarea
                                    value={verificationData.reviewNotes}
                                    onChange={(e) => setVerificationData({ ...verificationData, reviewNotes: e.target.value })}
                                    rows={5}
                                    placeholder="Add verification notes..."
                                />
                            </div>
                            <div className={styles.formActions}>
                                <button onClick={handleSaveVerification} disabled={actionLoading === 'saving'}>
                                    {actionLoading === 'saving' ? 'Saving...' : 'Save Verification'}
                                </button>
                                <button onClick={() => setShowVerificationForm(false)}>Cancel</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className={styles.doctorsList}>
                {doctors.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No doctors found with status: {filter}</p>
                    </div>
                ) : (
                    doctors.map((doctor) => (
                        <div key={doctor.id} className={styles.doctorCard}>
                            <div className={styles.doctorHeader}>
                                <div>
                                    <h3>{doctor.name}</h3>
                                    <p className={styles.doctorMeta}>
                                        {doctor.specialization} • {doctor.medicalDegree}
                                        {doctor.licenseNumber && ` • License: ${doctor.licenseNumber}`}
                                    </p>
                                    <p className={styles.hospitalInfo}>
                                        {doctor.hospital.name} • {doctor.hospital.city}
                                    </p>
                                </div>
                                <div
                                    className={styles.statusBadge}
                                    style={{ backgroundColor: getStatusColor(doctor.verificationStatus) + '20', color: getStatusColor(doctor.verificationStatus) }}
                                >
                                    {doctor.verificationStatus.replace(/_/g, ' ')}
                                </div>
                            </div>

                            {doctor.verification && (
                                <div className={styles.verificationDetails}>
                                    <div className={styles.credentialScore}>
                                        Credential Score: {doctor.verification.credentialScore || 0}%
                                    </div>
                                    <div className={styles.verificationChecks}>
                                        <span className={doctor.verification.medicalDegreeVerified ? styles.verified : styles.notVerified}>
                                            {doctor.verification.medicalDegreeVerified ? '✓' : '✗'} Medical Degree
                                        </span>
                                        <span className={doctor.verification.licenseVerified ? styles.verified : styles.notVerified}>
                                            {doctor.verification.licenseVerified ? '✓' : '✗'} License
                                        </span>
                                        <span className={doctor.verification.specializationVerified ? styles.verified : styles.notVerified}>
                                            {doctor.verification.specializationVerified ? '✓' : '✗'} Specialization
                                        </span>
                                        <span className={doctor.verification.certificationsVerified ? styles.verified : styles.notVerified}>
                                            {doctor.verification.certificationsVerified ? '✓' : '✗'} Certifications
                                        </span>
                                        <span className={doctor.verification.backgroundCheckCompleted ? styles.verified : styles.notVerified}>
                                            {doctor.verification.backgroundCheckCompleted ? '✓' : '✗'} Background Check
                                        </span>
                                    </div>
                                </div>
                            )}

                            <div className={styles.actions}>
                                {doctor.verificationStatus === 'PENDING' && (
                                    <button
                                        onClick={() => handleStartVerification(doctor)}
                                        className={styles.verifyBtn}
                                    >
                                        Start Verification
                                    </button>
                                )}
                                {doctor.verificationStatus === 'UNDER_REVIEW' && (
                                    <>
                                        <button
                                            onClick={() => handleStartVerification(doctor)}
                                            className={styles.reviewBtn}
                                        >
                                            Review Details
                                        </button>
                                        <button
                                            onClick={() => handleApprove(doctor.id)}
                                            disabled={actionLoading === doctor.id}
                                            className={styles.approveBtn}
                                        >
                                            {actionLoading === doctor.id ? 'Processing...' : 'Approve'}
                                        </button>
                                        <button
                                            onClick={() => handleReject(doctor.id)}
                                            disabled={actionLoading === doctor.id}
                                            className={styles.rejectBtn}
                                        >
                                            Reject
                                        </button>
                                    </>
                                )}
                                {doctor.verificationStatus === 'REVISION_REQUESTED' && (
                                    <button
                                        onClick={() => handleStartVerification(doctor)}
                                        className={styles.verifyBtn}
                                    >
                                        Review Revision
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

