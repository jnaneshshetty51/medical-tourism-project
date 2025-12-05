'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './travel.module.css';

interface TravelCoordination {
  id: string;
  case: {
    id: string;
    caseNumber: string;
    patient: {
      name: string;
    };
    treatment: string;
  };
  arrivalDate?: string;
  departureDate?: string;
  arrivalStatus: string;
  departureStatus: string;
  hotelName?: string;
  pickupRequired: boolean;
  pickupStatus: string;
  visaRequired: boolean;
  visaStatus: string;
}

export default function TravelCoordinationPage() {
  const [travels, setTravels] = useState<TravelCoordination[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchTravelCoordinations();
    fetchRecommendedHotels();
  }, []);

  const fetchTravelCoordinations = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/travel');
      const data = await response.json();
      if (response.ok) {
        setTravels(data || []);
        calculateStats(data || []);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendedHotels = async () => {
    try {
      const response = await fetch('/api/hospital/travel/hotels');
      const data = await response.json();
      if (response.ok) {
        setHotels(data.hotels || []);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const calculateStats = (data: TravelCoordination[]) => {
    setStats({
      total: data.length,
      upcoming: data.filter((t) => t.arrivalStatus === 'SCHEDULED').length,
      arrived: data.filter((t) => t.arrivalStatus === 'ARRIVED').length,
      needsPickup: data.filter((t) => t.pickupRequired && t.pickupStatus === 'PENDING').length,
      needsVisa: data.filter((t) => t.visaRequired && t.visaStatus === 'NOT_APPLIED').length,
    });
  };

  const viewTravelDetails = (caseId: string) => {
    router.push(`/hospital/cases/${caseId}/travel`);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>✈️ Travel & Accommodation Coordination</h1>
          <p className={styles.subtitle}>
            End-to-end travel coordination for international patients
          </p>
        </div>
        <button className={styles.primaryButton}>Add Recommended Hotel</button>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.total}</div>
            <div className={styles.statLabel}>Total Coordinations</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.info}`}>{stats.upcoming}</div>
            <div className={styles.statLabel}>Upcoming Arrivals</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.success}`}>{stats.arrived}</div>
            <div className={styles.statLabel}>Currently Here</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.warning}`}>{stats.needsPickup}</div>
            <div className={styles.statLabel}>Pending Pickups</div>
          </div>
        </div>
      )}

      {/* Recommended Hotels */}
      <div className={styles.section}>
        <h2>🏨 Recommended Hotels</h2>
        <div className={styles.hotelsGrid}>
          {hotels.length === 0 ? (
            <div className={styles.empty}>No hotels added yet</div>
          ) : (
            hotels.map((hotel) => (
              <div key={hotel.id} className={styles.hotelCard}>
                <h3>{hotel.name}</h3>
                <div className={styles.hotelInfo}>
                  <div>📍 {hotel.address}</div>
                  <div>⭐ {hotel.starRating} stars</div>
                  <div>🚶 {hotel.distanceToHospital} km from hospital</div>
                  <div className={styles.price}>
                    {hotel.currency} {hotel.averagePricePerNight}/night
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Active Travel Coordinations */}
      <div className={styles.section}>
        <h2>Active Travel Coordinations</h2>
        <div className={styles.travelsTable}>
          {loading ? (
            <div className={styles.loading}>Loading coordinations...</div>
          ) : travels.length === 0 ? (
            <div className={styles.empty}>No active travel coordinations</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Case #</th>
                  <th>Patient</th>
                  <th>Treatment</th>
                  <th>Arrival</th>
                  <th>Departure</th>
                  <th>Hotel</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {travels.map((travel) => (
                  <tr key={travel.id}>
                    <td>{travel.case.caseNumber}</td>
                    <td>{travel.case.patient.name}</td>
                    <td>{travel.case.treatment}</td>
                    <td>
                      {travel.arrivalDate
                        ? new Date(travel.arrivalDate).toLocaleDateString()
                        : 'TBD'}
                    </td>
                    <td>
                      {travel.departureDate
                        ? new Date(travel.departureDate).toLocaleDateString()
                        : 'TBD'}
                    </td>
                    <td>{travel.hotelName || 'Not booked'}</td>
                    <td>
                      <div className={styles.statusBadges}>
                        <span
                          className={`${styles.statusBadge} ${
                            styles[travel.arrivalStatus.toLowerCase()]
                          }`}
                        >
                          {travel.arrivalStatus}
                        </span>
                        {travel.pickupRequired && (
                          <span className={styles.iconBadge}>🚗</span>
                        )}
                        {travel.visaRequired && (
                          <span className={styles.iconBadge}>📋</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <button
                        className={styles.actionButton}
                        onClick={() => viewTravelDetails(travel.case.id)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

