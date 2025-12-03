'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './calendar.module.css';

interface Surgeon {
  id: string;
  name: string;
  specialization: string;
}

interface Availability {
  id: string;
  resourceType: string;
  resourceName: string;
  surgeon?: Surgeon;
  date: string;
  startTime: string;
  endTime: string;
  totalCapacity: number;
  availableCapacity: number;
  actualAvailableCapacity: number;
  bookedCapacity: number;
  isAvailable: boolean;
  isBlocked: boolean;
  blockReason?: string;
}

interface Booking {
  id: string;
  resourceType: string;
  resourceName: string;
  surgeon?: Surgeon;
  bookingDate: string;
  startTime: string;
  endTime: string;
  patientName?: string;
  procedureType?: string;
  status: string;
  hasConflict: boolean;
}

export default function CalendarPage() {
  const router = useRouter();
  const [view, setView] = useState<'month' | 'week'>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [surgeons, setSurgeons] = useState<Surgeon[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResource, setSelectedResource] = useState<string>('all');
  const [selectedSurgeon, setSelectedSurgeon] = useState<string>('all');

  useEffect(() => {
    fetchData();
  }, [currentDate, view, selectedResource, selectedSurgeon]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const { startDate, endDate } = getDateRange();

      // Fetch availabilities
      const availParams = new URLSearchParams({
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
      });

      if (selectedResource !== 'all') {
        availParams.append('resourceType', selectedResource);
      }
      if (selectedSurgeon !== 'all') {
        availParams.append('surgeonId', selectedSurgeon);
      }

      const availResponse = await fetch(`/api/hospital/availability?${availParams}`);
      const availData = await availResponse.json();

      // Fetch bookings
      const bookingParams = new URLSearchParams({
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
      });

      if (selectedResource !== 'all') {
        bookingParams.append('resourceType', selectedResource);
      }
      if (selectedSurgeon !== 'all') {
        bookingParams.append('surgeonId', selectedSurgeon);
      }

      const bookingResponse = await fetch(`/api/hospital/bookings?${bookingParams}`);
      const bookingData = await bookingResponse.json();

      // Fetch surgeons
      const surgeonsResponse = await fetch('/api/hospital/surgeons');
      const surgeonsData = await surgeonsResponse.json();

      if (availResponse.ok) {
        setAvailabilities(availData.availabilities || []);
      }

      if (bookingResponse.ok) {
        setBookings(bookingData.bookings || []);
      }

      if (surgeonsResponse.ok) {
        setSurgeons(surgeonsData.surgeons || []);
      }
    } catch (error) {
      console.error('Error fetching calendar data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDateRange = () => {
    const start = new Date(currentDate);
    const end = new Date(currentDate);

    if (view === 'month') {
      start.setDate(1);
      end.setMonth(end.getMonth() + 1);
      end.setDate(0);
    } else {
      // Week view
      const day = start.getDay();
      const diff = start.getDate() - day;
      start.setDate(diff);
      end.setDate(diff + 6);
    }

    return { startDate: start, endDate: end };
  };

  const getDaysInView = () => {
    const { startDate, endDate } = getDateRange();
    const days = [];
    const current = new Date(startDate);

    while (current <= endDate) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return days;
  };

  const getEventsForDay = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    
    const dayAvailabilities = availabilities.filter(
      (avail) => avail.date.split('T')[0] === dateStr
    );

    const dayBookings = bookings.filter(
      (booking) => booking.bookingDate.split('T')[0] === dateStr
    );

    return { availabilities: dayAvailabilities, bookings: dayBookings };
  };

  const navigate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (view === 'month') {
      newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
    } else {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const formatMonthYear = () => {
    return currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  const days = getDaysInView();

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading calendar...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Calendar & Availability</h1>
          <p className={styles.subtitle}>Manage resource scheduling and bookings</p>
        </div>
        <div className={styles.headerActions}>
          <button
            className={styles.addButton}
            onClick={() => router.push('/hospital/calendar/availability/new')}
          >
            + Add Availability
          </button>
          <button
            className={styles.addButton}
            onClick={() => router.push('/hospital/calendar/booking/new')}
          >
            + New Booking
          </button>
          <button
            className={styles.addButton}
            onClick={() => router.push('/hospital/surgeons')}
          >
            Manage Surgeons
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.navigation}>
          <button onClick={() => navigate('prev')} className={styles.navButton}>
            ← Prev
          </button>
          <button onClick={goToToday} className={styles.todayButton}>
            Today
          </button>
          <button onClick={() => navigate('next')} className={styles.navButton}>
            Next →
          </button>
          <span className={styles.currentPeriod}>{formatMonthYear()}</span>
        </div>

        <div className={styles.viewToggle}>
          <button
            className={`${styles.viewButton} ${view === 'week' ? styles.active : ''}`}
            onClick={() => setView('week')}
          >
            Week
          </button>
          <button
            className={`${styles.viewButton} ${view === 'month' ? styles.active : ''}`}
            onClick={() => setView('month')}
          >
            Month
          </button>
        </div>

        <div className={styles.filters}>
          <select
            value={selectedResource}
            onChange={(e) => setSelectedResource(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="all">All Resources</option>
            <option value="BED">Beds</option>
            <option value="OPERATING_ROOM">Operating Rooms</option>
            <option value="SURGEON">Surgeons</option>
            <option value="EQUIPMENT">Equipment</option>
          </select>

          <select
            value={selectedSurgeon}
            onChange={(e) => setSelectedSurgeon(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="all">All Surgeons</option>
            {surgeons.map((surgeon) => (
              <option key={surgeon.id} value={surgeon.id}>
                {surgeon.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Legend */}
      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <span className={`${styles.legendDot} ${styles.available}`}></span>
          <span>Available</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendDot} ${styles.booked}`}></span>
          <span>Booked</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendDot} ${styles.blocked}`}></span>
          <span>Blocked</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendDot} ${styles.conflict}`}></span>
          <span>Conflict</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className={styles.calendar}>
        {/* Day headers */}
        <div className={styles.dayHeaders}>
          {days.slice(0, view === 'month' ? 7 : days.length).map((day, index) => (
            <div key={index} className={styles.dayHeader}>
              <div className={styles.dayName}>
                {day.toLocaleString('default', { weekday: 'short' })}
              </div>
              <div className={styles.dayDate}>{day.getDate()}</div>
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className={`${styles.grid} ${view === 'month' ? styles.monthGrid : styles.weekGrid}`}>
          {days.map((day, index) => {
            const { availabilities: dayAvails, bookings: dayBookings } = getEventsForDay(day);
            const isToday =
              day.toDateString() === new Date().toDateString();

            return (
              <div
                key={index}
                className={`${styles.dayCell} ${isToday ? styles.today : ''}`}
              >
                <div className={styles.dayCellHeader}>
                  {view === 'month' && (
                    <span className={styles.cellDate}>{day.getDate()}</span>
                  )}
                </div>

                <div className={styles.events}>
                  {/* Availability slots */}
                  {dayAvails.map((avail) => (
                    <div
                      key={avail.id}
                      className={`${styles.event} ${styles.availability} ${
                        avail.isBlocked ? styles.blocked : styles.available
                      }`}
                      onClick={() =>
                        router.push(`/hospital/calendar/availability/${avail.id}`)
                      }
                    >
                      <div className={styles.eventTime}>
                        {avail.startTime} - {avail.endTime}
                      </div>
                      <div className={styles.eventTitle}>
                        {avail.resourceName}
                      </div>
                      {!avail.isBlocked && (
                        <div className={styles.eventCapacity}>
                          {avail.actualAvailableCapacity}/{avail.totalCapacity}
                        </div>
                      )}
                      {avail.isBlocked && (
                        <div className={styles.eventBlocked}>
                          {avail.blockReason || 'Blocked'}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Bookings */}
                  {dayBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className={`${styles.event} ${styles.booking} ${
                        booking.hasConflict ? styles.conflict : ''
                      }`}
                      onClick={() =>
                        router.push(`/hospital/calendar/booking/${booking.id}`)
                      }
                    >
                      <div className={styles.eventTime}>
                        {booking.startTime} - {booking.endTime}
                      </div>
                      <div className={styles.eventTitle}>
                        {booking.patientName || 'Booking'}
                      </div>
                      <div className={styles.eventProcedure}>
                        {booking.procedureType}
                      </div>
                      {booking.hasConflict && (
                        <div className={styles.conflictBadge}>⚠️ Conflict</div>
                      )}
                    </div>
                  ))}

                  {dayAvails.length === 0 && dayBookings.length === 0 && (
                    <div className={styles.noEvents}>No events</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary Stats */}
      <div className={styles.stats}>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{availabilities.length}</div>
          <div className={styles.statLabel}>Available Slots</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{bookings.length}</div>
          <div className={styles.statLabel}>Total Bookings</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>
            {bookings.filter((b) => b.hasConflict).length}
          </div>
          <div className={styles.statLabel}>Conflicts</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>
            {availabilities.filter((a) => a.isBlocked).length}
          </div>
          <div className={styles.statLabel}>Blocked Slots</div>
        </div>
      </div>
    </div>
  );
}

