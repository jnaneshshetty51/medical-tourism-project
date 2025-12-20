'use client';

import { useState, useEffect } from 'react';
import styles from './TravelCoordinationSection.module.css';

interface TravelPlan {
    id: string;
    visaStatus: string;
    flightStatus: string;
    hotelStatus: string;
    airportPickupStatus: string;
    visaNotes?: string;
    flightDetails?: string;
    hotelDetails?: string;
    airportPickupDetails?: string;
}

interface TravelCoordination {
    id: string;
    status: string;
    arrivalDate?: string;
    arrivalFlightNo?: string;
    arrivalAirport?: string;
    arrivalTime?: string;
    departureDate?: string;
    departureFlightNo?: string;
    departureTime?: string;
    pickupRequired: boolean;
    pickupArranged: boolean;
    pickupDriver?: string;
    pickupVehicle?: string;
    hotelName?: string;
    hotelAddress?: string;
    hotelPhone?: string;
    hotelCheckIn?: string;
    hotelCheckOut?: string;
    hotelConfirmation?: string;
    visaRequired: boolean;
    visaType?: string;
    visaStatus?: string;
    visaApplicationDate?: string;
    visaApprovalDate?: string;
    hospital: {
        id: string;
        name: string;
        city: string;
    };
}

interface TravelCoordinationSectionProps {
    caseId: string;
}

export default function TravelCoordinationSection({ caseId }: TravelCoordinationSectionProps) {
    const [travelPlan, setTravelPlan] = useState<TravelPlan | null>(null);
    const [coordination, setCoordination] = useState<TravelCoordination | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        visaStatus: '',
        flightStatus: '',
        hotelStatus: '',
        airportPickupStatus: '',
        arrivalDate: '',
        arrivalFlightNo: '',
        arrivalAirport: '',
        hotelName: '',
        hotelCheckIn: '',
        hotelCheckOut: '',
        hotelConfirmation: '',
        pickupArranged: false,
        pickupDriver: '',
    });

    useEffect(() => {
        fetchTravelCoordination();
    }, [caseId]);

    const fetchTravelCoordination = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/admin/cases/${caseId}/travel-coordination`);
            const data = await res.json();
            if (res.ok) {
                setTravelPlan(data.travelPlan);
                setCoordination(data.coordination);
                if (data.travelPlan) {
                    setFormData({
                        visaStatus: data.travelPlan.visaStatus || '',
                        flightStatus: data.travelPlan.flightStatus || '',
                        hotelStatus: data.travelPlan.hotelStatus || '',
                        airportPickupStatus: data.travelPlan.airportPickupStatus || '',
                        arrivalDate: data.coordination?.arrivalDate ? new Date(data.coordination.arrivalDate).toISOString().split('T')[0] : '',
                        arrivalFlightNo: data.coordination?.arrivalFlightNo || '',
                        arrivalAirport: data.coordination?.arrivalAirport || '',
                        hotelName: data.coordination?.hotelName || '',
                        hotelCheckIn: data.coordination?.hotelCheckIn ? new Date(data.coordination.hotelCheckIn).toISOString().split('T')[0] : '',
                        hotelCheckOut: data.coordination?.hotelCheckOut ? new Date(data.coordination.hotelCheckOut).toISOString().split('T')[0] : '',
                        hotelConfirmation: data.coordination?.hotelConfirmation || '',
                        pickupArranged: data.coordination?.pickupArranged || false,
                        pickupDriver: data.coordination?.pickupDriver || '',
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching travel coordination:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch(`/api/admin/cases/${caseId}/travel-coordination`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                alert('Travel coordination updated successfully');
                fetchTravelCoordination();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to update travel coordination');
            }
        } catch (error) {
            console.error('Error updating travel coordination:', error);
            alert('Failed to update travel coordination');
        } finally {
            setSaving(false);
        }
    };

    const getStatusColor = (status: string) => {
        const statusMap: Record<string, string> = {
            APPROVED: '#10b981',
            BOOKED: '#10b981',
            SCHEDULED: '#10b981',
            IN_PROGRESS: '#f59e0b',
            PENDING: '#6b7280',
            NOT_BOOKED: '#ef4444',
            NOT_SCHEDULED: '#ef4444',
        };
        return statusMap[status] || '#6b7280';
    };

    if (loading) {
        return <div className={styles.loading}>Loading travel coordination...</div>;
    }

    if (!travelPlan && !coordination) {
        return (
            <div className={styles.empty}>
                <span className={styles.emptyIcon}>✈️</span>
                <p>Travel coordination has not been initiated yet.</p>
                <p className={styles.emptySubtext}>
                    Travel coordination is automatically initiated when a patient accepts a quote.
                </p>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            {/* Status Overview */}
            <div className={styles.statusGrid}>
                <div className={styles.statusCard}>
                    <div className={styles.statusHeader}>
                        <span className={styles.statusIcon}>📋</span>
                        <span className={styles.statusLabel}>Visa Status</span>
                    </div>
                    <div
                        className={styles.statusValue}
                        style={{ color: getStatusColor(travelPlan?.visaStatus || '') }}
                    >
                        {travelPlan?.visaStatus || 'NOT_STARTED'}
                    </div>
                </div>

                <div className={styles.statusCard}>
                    <div className={styles.statusHeader}>
                        <span className={styles.statusIcon}>✈️</span>
                        <span className={styles.statusLabel}>Flight Status</span>
                    </div>
                    <div
                        className={styles.statusValue}
                        style={{ color: getStatusColor(travelPlan?.flightStatus || '') }}
                    >
                        {travelPlan?.flightStatus || 'NOT_BOOKED'}
                    </div>
                </div>

                <div className={styles.statusCard}>
                    <div className={styles.statusHeader}>
                        <span className={styles.statusIcon}>🏨</span>
                        <span className={styles.statusLabel}>Hotel Status</span>
                    </div>
                    <div
                        className={styles.statusValue}
                        style={{ color: getStatusColor(travelPlan?.hotelStatus || '') }}
                    >
                        {travelPlan?.hotelStatus || 'NOT_BOOKED'}
                    </div>
                </div>

                <div className={styles.statusCard}>
                    <div className={styles.statusHeader}>
                        <span className={styles.statusIcon}>🚗</span>
                        <span className={styles.statusLabel}>Pickup Status</span>
                    </div>
                    <div
                        className={styles.statusValue}
                        style={{ color: getStatusColor(travelPlan?.airportPickupStatus || '') }}
                    >
                        {travelPlan?.airportPickupStatus || 'NOT_SCHEDULED'}
                    </div>
                </div>
            </div>

            {/* Travel Details Form */}
            <div className={styles.formSection}>
                <h4 className={styles.formTitle}>Travel Details</h4>
                <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                        <label>Visa Status</label>
                        <select
                            value={formData.visaStatus}
                            onChange={(e) => setFormData({ ...formData, visaStatus: e.target.value })}
                        >
                            <option value="PENDING">Pending</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="APPROVED">Approved</option>
                            <option value="REJECTED">Rejected</option>
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label>Flight Status</label>
                        <select
                            value={formData.flightStatus}
                            onChange={(e) => setFormData({ ...formData, flightStatus: e.target.value })}
                        >
                            <option value="NOT_BOOKED">Not Booked</option>
                            <option value="REQUESTED">Requested</option>
                            <option value="BOOKED">Booked</option>
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label>Arrival Date</label>
                        <input
                            type="date"
                            value={formData.arrivalDate}
                            onChange={(e) => setFormData({ ...formData, arrivalDate: e.target.value })}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Arrival Flight Number</label>
                        <input
                            type="text"
                            value={formData.arrivalFlightNo}
                            onChange={(e) => setFormData({ ...formData, arrivalFlightNo: e.target.value })}
                            placeholder="e.g., AI 101"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Arrival Airport</label>
                        <input
                            type="text"
                            value={formData.arrivalAirport}
                            onChange={(e) => setFormData({ ...formData, arrivalAirport: e.target.value })}
                            placeholder="e.g., BLR - Kempegowda International Airport"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Hotel Status</label>
                        <select
                            value={formData.hotelStatus}
                            onChange={(e) => setFormData({ ...formData, hotelStatus: e.target.value })}
                        >
                            <option value="NOT_BOOKED">Not Booked</option>
                            <option value="REQUESTED">Requested</option>
                            <option value="BOOKED">Booked</option>
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label>Hotel Name</label>
                        <input
                            type="text"
                            value={formData.hotelName}
                            onChange={(e) => setFormData({ ...formData, hotelName: e.target.value })}
                            placeholder="Hotel name"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Hotel Check-in</label>
                        <input
                            type="date"
                            value={formData.hotelCheckIn}
                            onChange={(e) => setFormData({ ...formData, hotelCheckIn: e.target.value })}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Hotel Check-out</label>
                        <input
                            type="date"
                            value={formData.hotelCheckOut}
                            onChange={(e) => setFormData({ ...formData, hotelCheckOut: e.target.value })}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Hotel Confirmation Number</label>
                        <input
                            type="text"
                            value={formData.hotelConfirmation}
                            onChange={(e) => setFormData({ ...formData, hotelConfirmation: e.target.value })}
                            placeholder="Booking confirmation number"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Airport Pickup Status</label>
                        <select
                            value={formData.airportPickupStatus}
                            onChange={(e) => setFormData({ ...formData, airportPickupStatus: e.target.value })}
                        >
                            <option value="NOT_SCHEDULED">Not Scheduled</option>
                            <option value="SCHEDULED">Scheduled</option>
                            <option value="CONFIRMED">Confirmed</option>
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label>Pickup Driver Name/Contact</label>
                        <input
                            type="text"
                            value={formData.pickupDriver}
                            onChange={(e) => setFormData({ ...formData, pickupDriver: e.target.value })}
                            placeholder="Driver name and contact number"
                        />
                    </div>
                </div>

                <div className={styles.formActions}>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className={styles.saveButton}
                    >
                        {saving ? 'Saving...' : 'Save Travel Details'}
                    </button>
                </div>
            </div>

            {/* Current Details Display */}
            {coordination && (
                <div className={styles.detailsSection}>
                    <h4 className={styles.detailsTitle}>Current Travel Arrangements</h4>
                    <div className={styles.detailsGrid}>
                        {coordination.arrivalDate && (
                            <div className={styles.detailItem}>
                                <strong>Arrival:</strong> {new Date(coordination.arrivalDate).toLocaleDateString()}
                                {coordination.arrivalFlightNo && ` • Flight: ${coordination.arrivalFlightNo}`}
                                {coordination.arrivalAirport && ` • Airport: ${coordination.arrivalAirport}`}
                            </div>
                        )}
                        {coordination.hotelName && (
                            <div className={styles.detailItem}>
                                <strong>Hotel:</strong> {coordination.hotelName}
                                {coordination.hotelCheckIn && ` • Check-in: ${new Date(coordination.hotelCheckIn).toLocaleDateString()}`}
                                {coordination.hotelCheckOut && ` • Check-out: ${new Date(coordination.hotelCheckOut).toLocaleDateString()}`}
                            </div>
                        )}
                        {coordination.pickupArranged && coordination.pickupDriver && (
                            <div className={styles.detailItem}>
                                <strong>Airport Pickup:</strong> Arranged • Driver: {coordination.pickupDriver}
                            </div>
                        )}
                        {coordination.visaStatus && (
                            <div className={styles.detailItem}>
                                <strong>Visa:</strong> {coordination.visaStatus}
                                {coordination.visaApprovalDate && ` • Approved: ${new Date(coordination.visaApprovalDate).toLocaleDateString()}`}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

