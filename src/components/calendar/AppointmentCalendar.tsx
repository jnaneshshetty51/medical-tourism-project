'use client';

import { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek, addDays, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, MapPin, Globe, Download, X, Check } from 'lucide-react';
import styles from './AppointmentCalendar.module.css';

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  available: boolean;
  capacity: number;
  booked: number;
  doctorId?: string;
  doctorName?: string;
}

interface Appointment {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  patientName: string;
  treatmentType: string;
  doctorName?: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  timeZone: string;
}

interface AppointmentCalendarProps {
  hospitalId?: string;
  doctorId?: string;
  patientView?: boolean;
}

const TIME_ZONES = [
  { value: 'Asia/Kolkata', label: 'India (IST)' },
  { value: 'America/New_York', label: 'New York (EST)' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (PST)' },
  { value: 'Europe/London', label: 'London (GMT)' },
  { value: 'Australia/Sydney', label: 'Sydney (AEST)' },
  { value: 'Asia/Dubai', label: 'Dubai (GST)' },
];

export default function AppointmentCalendar({ hospitalId, doctorId, patientView = false }: AppointmentCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedTimeZone, setSelectedTimeZone] = useState('Asia/Kolkata');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [dragging, setDragging] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedDate) {
      fetchTimeSlots();
    }
    fetchAppointments();
  }, [selectedDate, hospitalId, doctorId]);

  const fetchTimeSlots = async () => {
    if (!selectedDate) return;
    
    setLoading(true);
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const url = `/api/appointments/availability?date=${dateStr}${hospitalId ? `&hospitalId=${hospitalId}` : ''}${doctorId ? `&doctorId=${doctorId}` : ''}`;
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setTimeSlots(data.slots || []);
      }
    } catch (error) {
      console.error('Error fetching time slots:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      const start = format(startOfMonth(currentDate), 'yyyy-MM-dd');
      const end = format(endOfMonth(currentDate), 'yyyy-MM-dd');
      const url = `/api/appointments?start=${start}&end=${end}${hospitalId ? `&hospitalId=${hospitalId}` : ''}`;
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setAppointments(data.appointments || []);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
  };

  const handleSlotClick = (slot: TimeSlot) => {
    if (slot.available) {
      setSelectedSlot(slot);
      setShowBookingModal(true);
    }
  };

  const handleBookAppointment = async () => {
    if (!selectedSlot || !selectedDate) return;

    try {
      const response = await fetch('/api/appointments/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: format(selectedDate, 'yyyy-MM-dd'),
          slotId: selectedSlot.id,
          startTime: selectedSlot.startTime,
          endTime: selectedSlot.endTime,
          hospitalId,
          doctorId,
          timeZone: selectedTimeZone,
        }),
      });

      if (response.ok) {
        alert('✅ Appointment booked successfully! You will receive confirmation via email and SMS.');
        setShowBookingModal(false);
        fetchTimeSlots();
        fetchAppointments();
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to book appointment');
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      alert('Failed to book appointment');
    }
  };

  const handleDragStart = (appointment: Appointment) => {
    setDragging(appointment);
  };

  const handleDrop = async (newDate: Date, newSlot: TimeSlot) => {
    if (!dragging || !newSlot.available) return;

    try {
      const response = await fetch(`/api/appointments/${dragging.id}/reschedule`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newDate: format(newDate, 'yyyy-MM-dd'),
          newStartTime: newSlot.startTime,
          newEndTime: newSlot.endTime,
        }),
      });

      if (response.ok) {
        alert('✅ Appointment rescheduled successfully!');
        fetchAppointments();
        fetchTimeSlots();
      }
    } catch (error) {
      console.error('Error rescheduling:', error);
    } finally {
      setDragging(null);
    }
  };

  const exportToGoogleCalendar = (appointment: Appointment) => {
    const startDate = `${appointment.date}T${appointment.startTime}:00`;
    const endDate = `${appointment.date}T${appointment.endTime}:00`;
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Medical Appointment - ' + appointment.treatmentType)}&dates=${startDate.replace(/[-:]/g, '')}/${endDate.replace(/[-:]/g, '')}&details=${encodeURIComponent('Appointment at AstraVeda')}`;
    window.open(url, '_blank');
  };

  const exportToAppleCalendar = (appointment: Appointment) => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Medical Appointment - ${appointment.treatmentType}
DTSTART:${appointment.date.replace(/-/g, '')}T${appointment.startTime.replace(/:/g, '')}00
DTEND:${appointment.date.replace(/-/g, '')}T${appointment.endTime.replace(/:/g, '')}00
DESCRIPTION:Appointment with ${appointment.doctorName || 'AstraVeda'}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'appointment.ics';
    a.click();
  };

  const getAvailabilityColor = (date: Date): string => {
    const dayAppointments = appointments.filter(apt => 
      isSameDay(parseISO(apt.date), date)
    );
    
    if (dayAppointments.length === 0) return 'green'; // Fully available
    if (dayAppointments.length < 5) return 'yellow'; // Partially booked
    return 'red'; // Fully booked
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h2 className={styles.title}>
            <CalendarIcon size={24} />
            Appointment Calendar
          </h2>
          <div className={styles.timeZoneSelector}>
            <Globe size={16} />
            <select
              value={selectedTimeZone}
              onChange={(e) => setSelectedTimeZone(e.target.value)}
              className={styles.timeZoneSelect}
            >
              {TIME_ZONES.map(tz => (
                <option key={tz.value} value={tz.value}>{tz.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.headerRight}>
          <div className={styles.viewToggle}>
            <button
              onClick={() => setView('month')}
              className={`${styles.viewButton} ${view === 'month' ? styles.active : ''}`}
            >
              Month
            </button>
            <button
              onClick={() => setView('week')}
              className={`${styles.viewButton} ${view === 'week' ? styles.active : ''}`}
            >
              Week
            </button>
            <button
              onClick={() => setView('day')}
              className={`${styles.viewButton} ${view === 'day' ? styles.active : ''}`}
            >
              Day
            </button>
          </div>
        </div>
      </div>

      {/* Month Navigation */}
      <div className={styles.navigation}>
        <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className={styles.navButton}>
          <ChevronLeft size={20} />
        </button>
        <h3 className={styles.currentMonth}>{format(currentDate, 'MMMM yyyy')}</h3>
        <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className={styles.navButton}>
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Legend */}
      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <span className={`${styles.dot} ${styles.green}`} />
          <span>Available</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.dot} ${styles.yellow}`} />
          <span>Limited</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.dot} ${styles.red}`} />
          <span>Fully Booked</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className={styles.calendar}>
        {/* Day Headers */}
        <div className={styles.dayHeaders}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className={styles.dayHeader}>{day}</div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className={styles.daysGrid}>
          {calendarDays.map(day => {
            const isCurrentMonth = day.getMonth() === currentDate.getMonth();
            const isToday = isSameDay(day, new Date());
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const availabilityColor = getAvailabilityColor(day);
            const dayAppointments = appointments.filter(apt => isSameDay(parseISO(apt.date), day));

            return (
              <div
                key={day.toISOString()}
                className={`${styles.dayCell} ${!isCurrentMonth ? styles.otherMonth : ''} ${isToday ? styles.today : ''} ${isSelected ? styles.selected : ''}`}
                onClick={() => handleDateClick(day)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => selectedSlot && handleDrop(day, selectedSlot)}
              >
                <div className={styles.dayNumber}>{format(day, 'd')}</div>
                {isCurrentMonth && (
                  <>
                    <div className={`${styles.availabilityDot} ${styles[availabilityColor]}`} />
                    {dayAppointments.length > 0 && (
                      <div className={styles.appointmentCount}>
                        {dayAppointments.length} {dayAppointments.length === 1 ? 'apt' : 'apts'}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Time Slots (when date selected) */}
      {selectedDate && (
        <div className={styles.timeSlotsSection}>
          <h3 className={styles.slotsTitle}>
            <Clock size={20} />
            Available Times for {format(selectedDate, 'EEEE, MMMM d, yyyy')}
          </h3>
          
          {loading ? (
            <div className={styles.loading}>Loading available slots...</div>
          ) : timeSlots.length === 0 ? (
            <div className={styles.noSlots}>No available slots for this date</div>
          ) : (
            <div className={styles.slotsGrid}>
              {timeSlots.map(slot => {
                const availabilityPercent = ((slot.capacity - slot.booked) / slot.capacity) * 100;
                const slotColor = availabilityPercent > 70 ? 'green' : availabilityPercent > 30 ? 'yellow' : 'red';
                
                return (
                  <button
                    key={slot.id}
                    onClick={() => handleSlotClick(slot)}
                    disabled={!slot.available}
                    className={`${styles.slotButton} ${styles[slotColor]} ${!slot.available ? styles.disabled : ''}`}
                    draggable={false}
                  >
                    <div className={styles.slotTime}>
                      {slot.startTime} - {slot.endTime}
                    </div>
                    {slot.doctorName && (
                      <div className={styles.slotDoctor}>{slot.doctorName}</div>
                    )}
                    <div className={styles.slotCapacity}>
                      {slot.capacity - slot.booked} / {slot.capacity} available
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Appointments List */}
      {appointments.length > 0 && (
        <div className={styles.appointmentsSection}>
          <h3 className={styles.appointmentsTitle}>Your Appointments</h3>
          <div className={styles.appointmentsList}>
            {appointments.map(apt => (
              <div
                key={apt.id}
                className={styles.appointmentCard}
                draggable={apt.status !== 'cancelled'}
                onDragStart={() => handleDragStart(apt)}
              >
                <div className={styles.appointmentHeader}>
                  <span className={`${styles.statusBadge} ${styles[apt.status]}`}>
                    {apt.status}
                  </span>
                  <span className={styles.appointmentDate}>
                    {format(parseISO(apt.date), 'MMM d, yyyy')}
                  </span>
                </div>
                <div className={styles.appointmentBody}>
                  <div className={styles.appointmentTime}>
                    <Clock size={16} />
                    {apt.startTime} - {apt.endTime}
                  </div>
                  <div className={styles.appointmentTreatment}>{apt.treatmentType}</div>
                  {apt.doctorName && (
                    <div className={styles.appointmentDoctor}>Dr. {apt.doctorName}</div>
                  )}
                </div>
                <div className={styles.appointmentActions}>
                  <button
                    onClick={() => exportToGoogleCalendar(apt)}
                    className={styles.exportButton}
                    title="Add to Google Calendar"
                  >
                    Google Calendar
                  </button>
                  <button
                    onClick={() => exportToAppleCalendar(apt)}
                    className={styles.exportButton}
                    title="Add to Apple Calendar"
                  >
                    Apple Calendar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {showBookingModal && selectedSlot && selectedDate && (
        <div className={styles.modal} onClick={() => setShowBookingModal(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3>Confirm Appointment</h3>
              <button onClick={() => setShowBookingModal(false)} className={styles.modalClose}>
                <X size={24} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.confirmationDetails}>
                <div className={styles.detailRow}>
                  <CalendarIcon size={20} />
                  <div>
                    <strong>Date</strong>
                    <span>{format(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
                  </div>
                </div>
                <div className={styles.detailRow}>
                  <Clock size={20} />
                  <div>
                    <strong>Time</strong>
                    <span>{selectedSlot.startTime} - {selectedSlot.endTime}</span>
                  </div>
                </div>
                {selectedSlot.doctorName && (
                  <div className={styles.detailRow}>
                    <MapPin size={20} />
                    <div>
                      <strong>Doctor</strong>
                      <span>Dr. {selectedSlot.doctorName}</span>
                    </div>
                  </div>
                )}
                <div className={styles.detailRow}>
                  <Globe size={20} />
                  <div>
                    <strong>Time Zone</strong>
                    <span>{TIME_ZONES.find(tz => tz.value === selectedTimeZone)?.label}</span>
                  </div>
                </div>
              </div>

              <div className={styles.reminderInfo}>
                <Check size={16} />
                <span>You'll receive automatic reminders via SMS and Email</span>
              </div>

              <div className={styles.calendarSyncInfo}>
                <Download size={16} />
                <span>After booking, you can add to your Google or Apple Calendar</span>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button onClick={() => setShowBookingModal(false)} className={styles.cancelButton}>
                Cancel
              </button>
              <button onClick={handleBookAppointment} className={styles.confirmButton}>
                <Check size={18} />
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

