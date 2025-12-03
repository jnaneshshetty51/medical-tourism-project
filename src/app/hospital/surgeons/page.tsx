'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './surgeons.module.css';

interface Surgeon {
  id: string;
  name: string;
  specialization: string;
  qualifications?: string;
  experience?: number;
  email?: string;
  phone?: string;
  isActive: boolean;
  casesCompleted: number;
  averageRating: number;
  _count: {
    availabilities: number;
    bookings: number;
  };
}

export default function SurgeonsPage() {
  const router = useRouter();
  const [surgeons, setSurgeons] = useState<Surgeon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSurgeon, setEditingSurgeon] = useState<Surgeon | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    specialization: 'CARDIOLOGY',
    qualifications: '',
    experience: '',
    email: '',
    phone: '',
  });

  const specializations = [
    'CARDIOLOGY',
    'ORTHOPEDIC',
    'NEUROLOGY',
    'ONCOLOGY',
    'COSMETIC',
    'DENTAL',
    'GENERAL',
  ];

  useEffect(() => {
    fetchSurgeons();
  }, []);

  const fetchSurgeons = async () => {
    try {
      const response = await fetch('/api/hospital/surgeons');
      const data = await response.json();

      if (response.ok) {
        setSurgeons(data.surgeons || []);
      }
    } catch (error) {
      console.error('Error fetching surgeons:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editingSurgeon
        ? `/api/hospital/surgeons/${editingSurgeon.id}`
        : '/api/hospital/surgeons';

      const method = editingSurgeon ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert(editingSurgeon ? 'Surgeon updated!' : 'Surgeon created!');
        setShowForm(false);
        setEditingSurgeon(null);
        setFormData({
          name: '',
          specialization: 'CARDIOLOGY',
          qualifications: '',
          experience: '',
          email: '',
          phone: '',
        });
        fetchSurgeons();
      } else {
        alert('Failed to save surgeon');
      }
    } catch (error) {
      console.error('Error saving surgeon:', error);
      alert('Error saving surgeon');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (surgeon: Surgeon) => {
    setEditingSurgeon(surgeon);
    setFormData({
      name: surgeon.name,
      specialization: surgeon.specialization,
      qualifications: surgeon.qualifications || '',
      experience: surgeon.experience?.toString() || '',
      email: surgeon.email || '',
      phone: surgeon.phone || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (surgeonId: string) => {
    if (!confirm('Are you sure you want to deactivate this surgeon?')) {
      return;
    }

    try {
      const response = await fetch(`/api/hospital/surgeons/${surgeonId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchSurgeons();
      } else {
        alert('Failed to deactivate surgeon');
      }
    } catch (error) {
      console.error('Error deactivating surgeon:', error);
    }
  };

  if (loading && !showForm) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading surgeons...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Surgeons & Doctors</h1>
          <p className={styles.subtitle}>Manage medical team members</p>
        </div>
        <button
          className={styles.addButton}
          onClick={() => {
            setShowForm(!showForm);
            setEditingSurgeon(null);
            setFormData({
              name: '',
              specialization: 'CARDIOLOGY',
              qualifications: '',
              experience: '',
              email: '',
              phone: '',
            });
          }}
        >
          {showForm ? 'Cancel' : '+ Add Surgeon'}
        </button>
      </div>

      {showForm && (
        <div className={styles.formSection}>
          <h2>{editingSurgeon ? 'Edit Surgeon' : 'Add New Surgeon'}</h2>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Specialization *</label>
                <select
                  value={formData.specialization}
                  onChange={(e) =>
                    setFormData({ ...formData, specialization: e.target.value })
                  }
                  required
                >
                  {specializations.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Qualifications</label>
                <input
                  type="text"
                  value={formData.qualifications}
                  onChange={(e) =>
                    setFormData({ ...formData, qualifications: e.target.value })
                  }
                  placeholder="MD, MBBS, MS, etc."
                />
              </div>

              <div className={styles.formGroup}>
                <label>Experience (years)</label>
                <input
                  type="number"
                  value={formData.experience}
                  onChange={(e) =>
                    setFormData({ ...formData, experience: e.target.value })
                  }
                  min="0"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>

              <div className={styles.formGroup}>
                <label>Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                />
              </div>
            </div>

            <div className={styles.formActions}>
              <button type="submit" className={styles.submitButton}>
                {editingSurgeon ? 'Update Surgeon' : 'Create Surgeon'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className={styles.grid}>
        {surgeons.map((surgeon) => (
          <div key={surgeon.id} className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h3 className={styles.surgeonName}>{surgeon.name}</h3>
                <div className={styles.specialization}>{surgeon.specialization}</div>
              </div>
              <div className={styles.status}>
                {surgeon.isActive ? (
                  <span className={styles.active}>Active</span>
                ) : (
                  <span className={styles.inactive}>Inactive</span>
                )}
              </div>
            </div>

            <div className={styles.cardBody}>
              {surgeon.qualifications && (
                <div className={styles.info}>
                  <strong>Qualifications:</strong> {surgeon.qualifications}
                </div>
              )}
              {surgeon.experience && (
                <div className={styles.info}>
                  <strong>Experience:</strong> {surgeon.experience} years
                </div>
              )}
              {surgeon.email && (
                <div className={styles.info}>
                  <strong>Email:</strong> {surgeon.email}
                </div>
              )}
              {surgeon.phone && (
                <div className={styles.info}>
                  <strong>Phone:</strong> {surgeon.phone}
                </div>
              )}

              <div className={styles.stats}>
                <div className={styles.stat}>
                  <div className={styles.statValue}>{surgeon.casesCompleted}</div>
                  <div className={styles.statLabel}>Cases</div>
                </div>
                <div className={styles.stat}>
                  <div className={styles.statValue}>
                    {surgeon._count.bookings}
                  </div>
                  <div className={styles.statLabel}>Bookings</div>
                </div>
                <div className={styles.stat}>
                  <div className={styles.statValue}>
                    {surgeon._count.availabilities}
                  </div>
                  <div className={styles.statLabel}>Slots</div>
                </div>
              </div>
            </div>

            <div className={styles.cardFooter}>
              <button
                className={styles.editButton}
                onClick={() => handleEdit(surgeon)}
              >
                Edit
              </button>
              <button
                className={styles.viewButton}
                onClick={() =>
                  router.push(`/hospital/surgeons/${surgeon.id}`)
                }
              >
                View Details
              </button>
              {surgeon.isActive && (
                <button
                  className={styles.deleteButton}
                  onClick={() => handleDelete(surgeon.id)}
                >
                  Deactivate
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {surgeons.length === 0 && !showForm && (
        <div className={styles.empty}>
          <p>No surgeons added yet</p>
          <button
            className={styles.addButton}
            onClick={() => setShowForm(true)}
          >
            Add Your First Surgeon
          </button>
        </div>
      )}
    </div>
  );
}

