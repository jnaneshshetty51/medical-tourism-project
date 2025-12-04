'use client';

import { useState, useEffect } from 'react';
import styles from './calendar.module.css';

interface Availability {
  id: string;
  resourceType: string;
  resourceName: string;
  date: string;
  startTime: string;
  endTime: string;
  totalCapacity: number;
  availableCapacity: number;
  isAvailable: boolean;
  hospital: {
    id: string;
    name: string;
  };
  surgeon?: {
    id: string;
    name: string;
    specialization: string;
  };
}

export default function AdminCalendarPage() {
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    hospitalId: '',
    resourceType: '',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchHospitals();
    fetchAvailabilities();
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

  const fetchAvailabilities = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.hospitalId) params.append('hospitalId', filters.hospitalId);
      if (filters.resourceType) params.append('resourceType', filters.resourceType);
      if (filters.date) params.append('date', filters.date);

      const response = await fetch(`/api/admin/calendar?${params}`);
      const data = await response.json();

      if (response.ok) {
        setAvailabilities(data.availabilities || []);
      }
    } catch (error) {
      console.error('Error fetching availabilities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'BED':
        return '🛏️';
      case 'OPERATING_ROOM':
        return '🏥';
      case 'SURGEON':
        return '👨‍⚕️';
      default:
        return '📅';
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Calendar & Availability</h1>
          <p className={styles.subtitle}>Platform-wide hospital availability management</p>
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
          <label>Resource Type</label>
          <select
            value={filters.resourceType}
            onChange={(e) => setFilters({ ...filters, resourceType: e.target.value })}
          >
            <option value="">All Types</option>
            <option value="BED">Beds</option>
            <option value="OPERATING_ROOM">Operating Rooms</option>
            <option value="SURGEON">Surgeons</option>
            <option value="EQUIPMENT">Equipment</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Date</label>
          <input
            type="date"
            value={filters.date}
            onChange={(e) => setFilters({ ...filters, date: e.target.value })}
          />
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading availability...</div>
      ) : (
        <div className={styles.availabilityGrid}>
          {availabilities.map((availability) => (
            <div key={availability.id} className={styles.availabilityCard}>
              <div className={styles.cardHeader}>
                <div className={styles.resourceIcon}>
                  {getResourceIcon(availability.resourceType)}
                </div>
                <div>
                  <h3>{availability.resourceName}</h3>
                  <p className={styles.hospitalName}>{availability.hospital.name}</p>
                </div>
              </div>
              <div className={styles.cardBody}>
                <div className={styles.infoRow}>
                  <span className={styles.label}>Type:</span>
                  <span>{availability.resourceType}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.label}>Date:</span>
                  <span>{new Date(availability.date).toLocaleDateString()}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.label}>Time:</span>
                  <span>{availability.startTime} - {availability.endTime}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.label}>Capacity:</span>
                  <span>
                    {availability.availableCapacity} / {availability.totalCapacity} available
                  </span>
                </div>
                {availability.surgeon && (
                  <div className={styles.infoRow}>
                    <span className={styles.label}>Surgeon:</span>
                    <span>{availability.surgeon.name} ({availability.surgeon.specialization})</span>
                  </div>
                )}
                <div className={styles.status}>
                  <span
                    className={`${styles.statusBadge} ${
                      availability.isAvailable ? styles.available : styles.unavailable
                    }`}
                  >
                    {availability.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && availabilities.length === 0 && (
        <div className={styles.empty}>
          <p>No availability found for the selected filters</p>
        </div>
      )}
    </div>
  );
}

