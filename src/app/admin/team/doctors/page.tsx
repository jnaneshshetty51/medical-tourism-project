'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './doctors.module.css';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  subSpecialty?: string;
  medicalDegree: string;
  yearsExperience?: number;
  totalCases: number;
  successRate: number;
  avgSatisfaction: number;
  isAvailable: boolean;
  isActive: boolean;
  hospital: {
    id: string;
    name: string;
  };
}

export default function AdminMedicalTeamPage() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    hospitalId: '',
    specialization: '',
    isAvailable: '',
  });

  useEffect(() => {
    fetchHospitals();
    fetchDoctors();
  }, [filters]);

  const fetchHospitals = async () => {
    try {
      const response = await fetch('/api/admin/hospitals');
      const data = await response.json();
      if (response.ok) {
        setHospitals(data.hospitals || []);
      }
    } catch (error) {
      console.error('Error fetching hospitals:', error);
    }
  };

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.hospitalId) params.append('hospitalId', filters.hospitalId);
      if (filters.specialization) params.append('specialization', filters.specialization);
      if (filters.isAvailable) params.append('isAvailable', filters.isAvailable);

      const response = await fetch(`/api/admin/team/doctors?${params}`);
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

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Medical Team Management</h1>
          <p className={styles.subtitle}>Platform-wide doctor and surgeon management</p>
        </div>
      </div>

      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label>Hospital</label>
          <select
            value={filters.hospitalId}
            onChange={(e) => setFilters({ ...filters, hospitalId: e.target.value })}
          >
            <option value="">All Hospitals</option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Specialization</label>
          <select
            value={filters.specialization}
            onChange={(e) => setFilters({ ...filters, specialization: e.target.value })}
          >
            <option value="">All Specializations</option>
            <option value="CARDIOLOGY">Cardiology</option>
            <option value="ORTHOPEDIC">Orthopedic</option>
            <option value="ONCOLOGY">Oncology</option>
            <option value="COSMETIC">Cosmetic</option>
            <option value="DENTAL">Dental</option>
            <option value="NEUROLOGY">Neurology</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Availability</label>
          <select
            value={filters.isAvailable}
            onChange={(e) => setFilters({ ...filters, isAvailable: e.target.value })}
          >
            <option value="">All</option>
            <option value="true">Available</option>
            <option value="false">Unavailable</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading doctors...</div>
      ) : (
        <div className={styles.doctorsGrid}>
          {doctors.map((doctor) => (
            <div key={doctor.id} className={styles.doctorCard}>
              <div className={styles.cardHeader}>
                <div>
                  <h3 className={styles.doctorName}>{doctor.name}</h3>
                  <p className={styles.degree}>{doctor.medicalDegree}</p>
                </div>
                <span className={`${styles.availabilityBadge} ${doctor.isAvailable ? styles.available : styles.unavailable}`}>
                  {doctor.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <div className={styles.cardBody}>
                <div className={styles.specialization}>
                  <strong>Specialization:</strong> {doctor.specialization}
                  {doctor.subSpecialty && ` - ${doctor.subSpecialty}`}
                </div>
                {doctor.yearsExperience && (
                  <div className={styles.experience}>
                    <strong>Experience:</strong> {doctor.yearsExperience} years
                  </div>
                )}
                <div className={styles.stats}>
                  <div className={styles.stat}>
                    <span className={styles.statLabel}>Cases:</span>
                    <span className={styles.statValue}>{doctor.totalCases}</span>
                  </div>
                  <div className={styles.stat}>
                    <span className={styles.statLabel}>Success Rate:</span>
                    <span className={styles.statValue}>{doctor.successRate.toFixed(1)}%</span>
                  </div>
                  <div className={styles.stat}>
                    <span className={styles.statLabel}>Satisfaction:</span>
                    <span className={styles.statValue}>{doctor.avgSatisfaction.toFixed(1)}/5</span>
                  </div>
                </div>
                <div className={styles.hospitalTag}>{doctor.hospital.name}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && doctors.length === 0 && (
        <div className={styles.empty}>
          <p>No doctors found</p>
        </div>
      )}
    </div>
  );
}

