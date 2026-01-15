'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import styles from './doctors.module.css';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualifications?: string;
  experience?: number;
  email?: string;
  phone?: string;
  bio?: string;
  languages?: string[];
  isActive: boolean;
  casesCompleted: number;
  averageRating: number;
  _count?: {
    availabilities?: number;
    bookings?: number;
    assignments?: number;
  };
}

interface DoctorFormData {
  name: string;
  specialization: string;
  qualifications: string;
  experience: string;
  email: string;
  phone: string;
  bio: string;
  languages: string;
}

export default function MedicalTeamPage() {
  const { data: session } = useSession();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  const [formData, setFormData] = useState<DoctorFormData>({
    name: '',
    specialization: 'CARDIOLOGY',
    qualifications: '',
    experience: '',
    email: '',
    phone: '',
    bio: '',
    languages: '',
  });

  const specializations = [
    'CARDIOLOGY',
    'ORTHOPEDIC',
    'NEUROLOGY',
    'ONCOLOGY',
    'COSMETIC',
    'DENTAL',
    'GENERAL',
    'PEDIATRICS',
    'GYNECOLOGY',
    'UROLOGY',
    'DERMATOLOGY',
    'OPHTHALMOLOGY',
  ];

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/doctors');
      const data = await response.json();

      if (response.ok) {
        setDoctors(data.doctors || []);
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editingDoctor
        ? `/api/hospital/doctors/${editingDoctor.id}`
        : '/api/hospital/doctors';

      const method = editingDoctor ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        experience: formData.experience ? parseInt(formData.experience) : undefined,
        languages: formData.languages ? formData.languages.split(',').map(l => l.trim()) : [],
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setShowForm(false);
        setEditingDoctor(null);
        resetForm();
        fetchDoctors();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to save doctor');
      }
    } catch (error) {
      console.error('Error saving doctor:', error);
      alert('Failed to save doctor');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setFormData({
      name: doctor.name,
      specialization: doctor.specialization,
      qualifications: doctor.qualifications || '',
      experience: doctor.experience?.toString() || '',
      email: doctor.email || '',
      phone: doctor.phone || '',
      bio: doctor.bio || '',
      languages: doctor.languages?.join(', ') || '',
    });
    setShowForm(true);
  };

  const handleToggleActive = async (doctorId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/hospital/doctors/${doctorId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      });

      if (response.ok) {
        fetchDoctors();
      }
    } catch (error) {
      console.error('Error toggling doctor status:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      specialization: 'CARDIOLOGY',
      qualifications: '',
      experience: '',
      email: '',
      phone: '',
      bio: '',
      languages: '',
    });
  };

  const getSpecializationIcon = (spec: string) => {
    const icons: Record<string, string> = {
      CARDIOLOGY: '❤️',
      ORTHOPEDIC: '🦴',
      NEUROLOGY: '🧠',
      ONCOLOGY: '🎗️',
      COSMETIC: '✨',
      DENTAL: '🦷',
      GENERAL: '🏥',
      PEDIATRICS: '👶',
      GYNECOLOGY: '👩‍⚕️',
      UROLOGY: '💧',
      DERMATOLOGY: '🔬',
      OPHTHALMOLOGY: '👁️',
    };
    return icons[spec] || '👨‍⚕️';
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>👨‍⚕️ Medical Team</h1>
          <p className={styles.subtitle}>Manage your hospital's doctors and medical staff</p>
        </div>
        <button
          className={styles.addButton}
          onClick={() => {
            setEditingDoctor(null);
            resetForm();
            setShowForm(true);
          }}
        >
          + Add Doctor
        </button>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>👨‍⚕️</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{doctors.length}</div>
            <div className={styles.statLabel}>Total Doctors</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>✅</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{doctors.filter(d => d.isActive).length}</div>
            <div className={styles.statLabel}>Active</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>📋</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>
              {doctors.reduce((sum, d) => sum + (d.casesCompleted || 0), 0)}
            </div>
            <div className={styles.statLabel}>Total Cases</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>⭐</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>
              {doctors.length > 0
                ? (doctors.reduce((sum, d) => sum + (d.averageRating || 0), 0) / doctors.length).toFixed(1)
                : '0.0'}
            </div>
            <div className={styles.statLabel}>Avg Rating</div>
          </div>
        </div>
      </div>

      {loading && doctors.length === 0 ? (
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Loading doctors...</p>
        </div>
      ) : doctors.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>👨‍⚕️</div>
          <h3>No Doctors Added Yet</h3>
          <p>Start building your medical team by adding doctors</p>
          <button className={styles.emptyButton} onClick={() => setShowForm(true)}>
            Add Your First Doctor
          </button>
        </div>
      ) : (
        <div className={styles.doctorsGrid}>
          {doctors.map((doctor) => (
            <div key={doctor.id} className={styles.doctorCard}>
              <div className={styles.cardHeader}>
                <div className={styles.doctorAvatar}>
                  {getSpecializationIcon(doctor.specialization)}
                </div>
                <div className={styles.cardHeaderInfo}>
                  <h3 className={styles.doctorName}>{doctor.name}</h3>
                  <p className={styles.specialization}>
                    {doctor.specialization.replace('_', ' ')}
                  </p>
                </div>
                <div className={styles.statusBadge}>
                  <span className={doctor.isActive ? styles.active : styles.inactive}>
                    {doctor.isActive ? '✓ Active' : '○ Inactive'}
                  </span>
                </div>
              </div>

              <div className={styles.cardBody}>
                {doctor.qualifications && (
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>🎓 Qualifications:</span>
                    <span className={styles.infoValue}>{doctor.qualifications}</span>
                  </div>
                )}
                {doctor.experience && (
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>📅 Experience:</span>
                    <span className={styles.infoValue}>{doctor.experience} years</span>
                  </div>
                )}
                {doctor.email && (
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>📧 Email:</span>
                    <span className={styles.infoValue}>{doctor.email}</span>
                  </div>
                )}
                {doctor.phone && (
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>📞 Phone:</span>
                    <span className={styles.infoValue}>{doctor.phone}</span>
                  </div>
                )}
                {doctor.languages && doctor.languages.length > 0 && (
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>🗣️ Languages:</span>
                    <div className={styles.languageTags}>
                      {doctor.languages.map((lang, idx) => (
                        <span key={idx} className={styles.languageTag}>{lang}</span>
                      ))}
                    </div>
                  </div>
                )}
                {doctor.bio && (
                  <div className={styles.bio}>
                    <p>{doctor.bio}</p>
                  </div>
                )}

                <div className={styles.stats}>
                  <div className={styles.stat}>
                    <span className={styles.statNumber}>{doctor.casesCompleted || 0}</span>
                    <span className={styles.statText}>Cases</span>
                  </div>
                  <div className={styles.stat}>
                    <span className={styles.statNumber}>
                      {doctor.averageRating ? doctor.averageRating.toFixed(1) : '0.0'}
                    </span>
                    <span className={styles.statText}>Rating</span>
                  </div>
                  <div className={styles.stat}>
                    <span className={styles.statNumber}>{doctor._count?.assignments || 0}</span>
                    <span className={styles.statText}>Assigned</span>
                  </div>
                </div>
              </div>

              <div className={styles.cardFooter}>
                <button
                  className={styles.viewButton}
                  onClick={() => setSelectedDoctor(doctor)}
                >
                  View Details
                </button>
                <button
                  className={styles.editButton}
                  onClick={() => handleEdit(doctor)}
                >
                  Edit
                </button>
                <button
                  className={styles.toggleButton}
                  onClick={() => handleToggleActive(doctor.id, doctor.isActive)}
                >
                  {doctor.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className={styles.modal} onClick={() => setShowForm(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>{editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}</h2>
              <button className={styles.closeButton} onClick={() => setShowForm(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Specialization *</label>
                  <select
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    required
                  >
                    {specializations.map((spec) => (
                      <option key={spec} value={spec}>
                        {spec.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Qualifications</label>
                  <input
                    type="text"
                    value={formData.qualifications}
                    onChange={(e) => setFormData({ ...formData, qualifications: e.target.value })}
                    placeholder="e.g., MBBS, MD, FRCS"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Experience (years)</label>
                  <input
                    type="number"
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                    min="0"
                    max="60"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                  <label>Languages (comma-separated)</label>
                  <input
                    type="text"
                    value={formData.languages}
                    onChange={(e) => setFormData({ ...formData, languages: e.target.value })}
                    placeholder="e.g., English, Spanish, Hindi"
                  />
                </div>
                <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                  <label>Bio</label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={3}
                    placeholder="Brief professional bio..."
                  />
                </div>
              </div>
              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => {
                    setShowForm(false);
                    setEditingDoctor(null);
                    resetForm();
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.submitButton} disabled={loading}>
                  {loading ? 'Saving...' : editingDoctor ? 'Update Doctor' : 'Add Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Doctor Details Modal */}
      {selectedDoctor && (
        <div className={styles.modal} onClick={() => setSelectedDoctor(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>{selectedDoctor.name}</h2>
              <button className={styles.closeButton} onClick={() => setSelectedDoctor(null)}>
                ×
              </button>
            </div>
            <div className={styles.detailsContent}>
              <div className={styles.detailsSection}>
                <h3>Professional Information</h3>
                <p><strong>Specialization:</strong> {selectedDoctor.specialization}</p>
                {selectedDoctor.qualifications && (
                  <p><strong>Qualifications:</strong> {selectedDoctor.qualifications}</p>
                )}
                {selectedDoctor.experience && (
                  <p><strong>Experience:</strong> {selectedDoctor.experience} years</p>
                )}
              </div>
              <div className={styles.detailsSection}>
                <h3>Contact Information</h3>
                {selectedDoctor.email && <p><strong>Email:</strong> {selectedDoctor.email}</p>}
                {selectedDoctor.phone && <p><strong>Phone:</strong> {selectedDoctor.phone}</p>}
              </div>
              {selectedDoctor.bio && (
                <div className={styles.detailsSection}>
                  <h3>Bio</h3>
                  <p>{selectedDoctor.bio}</p>
                </div>
              )}
              <div className={styles.detailsSection}>
                <h3>Performance</h3>
                <p><strong>Cases Completed:</strong> {selectedDoctor.casesCompleted || 0}</p>
                <p><strong>Average Rating:</strong> {selectedDoctor.averageRating?.toFixed(1) || '0.0'} / 5.0</p>
                <p><strong>Current Assignments:</strong> {selectedDoctor._count?.assignments || 0}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

