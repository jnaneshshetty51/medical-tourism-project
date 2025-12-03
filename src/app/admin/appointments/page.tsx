'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, Trash2, Edit2, Check, X, Filter, Search, CalendarDays, Users, CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react';
import styles from './appointments.module.css';

interface TimeSlot {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    duration: number;
    isAvailable: boolean;
    staffId?: string | null;
    appointment?: {
        id: string;
        title: string;
        status: string;
    } | null;
}

export default function AdminAppointmentsPage() {
    const [slots, setSlots] = useState<TimeSlot[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingSlot, setEditingSlot] = useState<TimeSlot | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'available' | 'booked'>('all');
    const [dateRange, setDateRange] = useState({
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    });

    // Create form state
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '17:00',
        duration: 30,
        staffId: '',
    });

    useEffect(() => {
        fetchSlots();
    }, [dateRange]);

    const fetchSlots = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                startDate: dateRange.startDate,
                endDate: dateRange.endDate,
            });
            const res = await fetch(`/api/admin/appointments/time-slots?${params}`);
            if (res.ok) {
                const data = await res.json();
                setSlots(data.slots || []);
            }
        } catch (error) {
            console.error('Error fetching slots:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/admin/appointments/time-slots', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setShowCreateModal(false);
                setFormData({
                    date: new Date().toISOString().split('T')[0],
                    startTime: '09:00',
                    endTime: '17:00',
                    duration: 30,
                    staffId: '',
                });
                fetchSlots();
            } else {
                const error = await res.json();
                alert(error.error || 'Failed to create time slots');
            }
        } catch (error) {
            console.error('Error creating slots:', error);
            alert('Failed to create time slots');
        }
    };

    const handleToggleAvailability = async (slot: TimeSlot) => {
        if (slot.appointment) {
            alert('Cannot change availability of slot with an appointment');
            return;
        }

        try {
            const res = await fetch('/api/admin/appointments/time-slots', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: slot.id,
                    isAvailable: !slot.isAvailable,
                }),
            });

            if (res.ok) {
                fetchSlots();
            }
        } catch (error) {
            console.error('Error updating slot:', error);
        }
    };

    const handleDelete = async (slotId: string) => {
        if (!confirm('Are you sure you want to delete this time slot?')) return;

        try {
            const res = await fetch(`/api/admin/appointments/time-slots?id=${slotId}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                fetchSlots();
            } else {
                const error = await res.json();
                alert(error.error || 'Failed to delete time slot');
            }
        } catch (error) {
            console.error('Error deleting slot:', error);
            alert('Failed to delete time slot');
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatTime = (time: string) => {
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    // Calculate stats
    const totalSlots = slots.length;
    const availableSlots = slots.filter(s => s.isAvailable && !s.appointment).length;
    const bookedSlots = slots.filter(s => s.appointment).length;
    const unavailableSlots = slots.filter(s => !s.isAvailable && !s.appointment).length;

    // Filter slots
    let filteredSlots = slots;
    if (filterStatus === 'available') {
        filteredSlots = slots.filter(s => s.isAvailable && !s.appointment);
    } else if (filterStatus === 'booked') {
        filteredSlots = slots.filter(s => s.appointment);
    }

    // Group slots by date
    const groupedSlots = filteredSlots.reduce((acc, slot) => {
        const date = slot.date.split('T')[0];
        if (!acc[date]) {
            acc[date] = [];
        }
        acc[date].push(slot);
        return acc;
    }, {} as Record<string, TimeSlot[]>);

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <Calendar className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>Appointment Management</h1>
                            <p className={styles.headerSubtitle}>Manage available appointment time slots and schedules</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className={styles.createBtn}
                    >
                        <Plus className={styles.btnIcon} />
                        Create Time Slots
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'rgba(17, 118, 110, 0.1)' }}>
                        <CalendarDays className={styles.statIconSvg} style={{ color: 'var(--premium-primary)' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Slots</p>
                        <h3 className={styles.statValue}>{totalSlots}</h3>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                        <CheckCircle2 className={styles.statIconSvg} style={{ color: '#10b981' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Available</p>
                        <h3 className={styles.statValue}>{availableSlots}</h3>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                        <Users className={styles.statIconSvg} style={{ color: '#3b82f6' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Booked</p>
                        <h3 className={styles.statValue}>{bookedSlots}</h3>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'rgba(239, 68, 68, 0.1)' }}>
                        <AlertCircle className={styles.statIconSvg} style={{ color: '#ef4444' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Unavailable</p>
                        <h3 className={styles.statValue}>{unavailableSlots}</h3>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className={styles.filtersCard}>
                <div className={styles.filtersRow}>
                    <div className={styles.dateFilters}>
                        <div className={styles.dateInputGroup}>
                            <label className={styles.dateLabel}>Start Date</label>
                            <input
                                type="date"
                                value={dateRange.startDate}
                                onChange={(e) =>
                                    setDateRange({ ...dateRange, startDate: e.target.value })
                                }
                                className={styles.dateInput}
                            />
                        </div>
                        <div className={styles.dateInputGroup}>
                            <label className={styles.dateLabel}>End Date</label>
                            <input
                                type="date"
                                value={dateRange.endDate}
                                onChange={(e) =>
                                    setDateRange({ ...dateRange, endDate: e.target.value })
                                }
                                className={styles.dateInput}
                            />
                        </div>
                    </div>
                    <div className={styles.filterControls}>
                        <div className={styles.searchBox}>
                            <Search className={styles.searchIcon} />
                            <input
                                type="text"
                                placeholder="Search slots..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className={styles.searchInput}
                            />
                        </div>
                        <div className={styles.statusFilter}>
                            <Filter className={styles.filterIcon} />
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value as any)}
                                className={styles.statusSelect}
                            >
                                <option value="all">All Slots</option>
                                <option value="available">Available</option>
                                <option value="booked">Booked</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Slots List */}
            {loading ? (
                <div className={styles.loadingState}>
                    <div className={styles.loadingSpinner}></div>
                    <p>Loading time slots...</p>
                </div>
            ) : Object.keys(groupedSlots).length === 0 ? (
                <div className={styles.emptyState}>
                    <Calendar className={styles.emptyIcon} />
                    <h3>No time slots found</h3>
                    <p>No time slots found for the selected date range and filters.</p>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className={styles.emptyActionBtn}
                    >
                        <Plus className={styles.btnIcon} />
                        Create time slots
                    </button>
                </div>
            ) : (
                <div className={styles.slotsContainer}>
                    {Object.entries(groupedSlots)
                        .sort((a, b) => a[0].localeCompare(b[0]))
                        .map(([date, dateSlots]) => (
                            <div key={date} className={styles.dateGroup}>
                                <div className={styles.dateHeader}>
                                    <div className={styles.dateHeaderContent}>
                                        <Calendar className={styles.dateHeaderIcon} />
                                        <div>
                                            <h3 className={styles.dateTitle}>{formatDate(date)}</h3>
                                            <p className={styles.dateSubtitle}>
                                                {dateSlots.length} slot{dateSlots.length !== 1 ? 's' : ''} • {dateSlots.filter(s => s.appointment).length} booked
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className={styles.slotsGrid}>
                                    {dateSlots.map((slot) => (
                                        <div
                                            key={slot.id}
                                            className={`${styles.slotCard} ${
                                                slot.appointment ? styles.slotCardBooked :
                                                slot.isAvailable ? styles.slotCardAvailable : styles.slotCardUnavailable
                                            }`}
                                        >
                                            <div className={styles.slotHeader}>
                                                <div className={styles.slotTime}>
                                                    <Clock className={styles.slotTimeIcon} />
                                                    <span className={styles.slotTimeText}>
                                                        {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                                                    </span>
                                                </div>
                                                <div className={styles.slotBadge}>
                                                    {slot.appointment ? (
                                                        <span className={styles.badgeBooked}>Booked</span>
                                                    ) : slot.isAvailable ? (
                                                        <span className={styles.badgeAvailable}>Available</span>
                                                    ) : (
                                                        <span className={styles.badgeUnavailable}>Unavailable</span>
                                                    )}
                                                </div>
                                            </div>
                                            {slot.appointment && (
                                                <div className={styles.slotAppointment}>
                                                    <div className={styles.appointmentInfo}>
                                                        <span className={styles.appointmentLabel}>Appointment:</span>
                                                        <span className={styles.appointmentTitle}>{slot.appointment.title}</span>
                                                    </div>
                                                    <span className={`${styles.appointmentStatus} ${
                                                        slot.appointment.status === 'CONFIRMED' ? styles.statusConfirmed :
                                                        slot.appointment.status === 'PENDING' ? styles.statusPending :
                                                        styles.statusCancelled
                                                    }`}>
                                                        {slot.appointment.status}
                                                    </span>
                                                </div>
                                            )}
                                            <div className={styles.slotDuration}>
                                                Duration: {slot.duration} minutes
                                            </div>
                                            <div className={styles.slotActions}>
                                                <button
                                                    onClick={() => handleToggleAvailability(slot)}
                                                    disabled={!!slot.appointment}
                                                    className={`${styles.actionBtn} ${styles.toggleBtn} ${
                                                        slot.isAvailable ? styles.toggleBtnUnavailable : styles.toggleBtnAvailable
                                                    }`}
                                                >
                                                    {slot.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(slot.id)}
                                                    disabled={!!slot.appointment}
                                                    className={`${styles.actionBtn} ${styles.deleteBtn}`}
                                                    title="Delete slot"
                                                >
                                                    <Trash2 className={styles.actionIcon} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                </div>
            )}

            {/* Create Modal */}
            {showCreateModal && (
                <div className={styles.modalOverlay} onClick={() => setShowCreateModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h2 className={styles.modalTitle}>Create Time Slots</h2>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className={styles.modalClose}
                            >
                                <X className={styles.modalCloseIcon} />
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className={styles.modalForm}>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>Date</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    className={styles.formInput}
                                />
                            </div>
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label className={styles.formLabel}>Start Time</label>
                                    <input
                                        type="time"
                                        required
                                        value={formData.startTime}
                                        onChange={(e) =>
                                            setFormData({ ...formData, startTime: e.target.value })
                                        }
                                        className={styles.formInput}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.formLabel}>End Time</label>
                                    <input
                                        type="time"
                                        value={formData.endTime}
                                        onChange={(e) =>
                                            setFormData({ ...formData, endTime: e.target.value })
                                        }
                                        className={styles.formInput}
                                    />
                                </div>
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>Duration (minutes)</label>
                                <input
                                    type="number"
                                    required
                                    min="15"
                                    step="15"
                                    value={formData.duration}
                                    onChange={(e) =>
                                        setFormData({ ...formData, duration: parseInt(e.target.value) })
                                    }
                                    className={styles.formInput}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>Staff ID (Optional)</label>
                                <input
                                    type="text"
                                    value={formData.staffId}
                                    onChange={(e) => setFormData({ ...formData, staffId: e.target.value })}
                                    placeholder="Leave empty for general slots"
                                    className={styles.formInput}
                                />
                            </div>
                            <div className={styles.modalActions}>
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className={styles.modalCancelBtn}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className={styles.modalSubmitBtn}
                                >
                                    Create Slots
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
