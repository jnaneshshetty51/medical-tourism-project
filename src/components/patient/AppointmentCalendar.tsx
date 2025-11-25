'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import styles from './AppointmentCalendar.module.css';

interface TimeSlot {
    id: string;
    startTime: string;
    endTime: string;
    duration: number;
    isAvailable: boolean;
}

interface AppointmentCalendarProps {
    selectedDate: Date | null;
    onDateSelect: (date: Date) => void;
    onTimeSlotSelect?: (slotId: string) => void;
    availableSlots?: TimeSlot[];
    loading?: boolean;
}

export default function AppointmentCalendar({
    selectedDate,
    onDateSelect,
    onTimeSlotSelect,
    availableSlots = [],
    loading = false,
}: AppointmentCalendarProps) {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        const days: (Date | null)[] = [];
        
        // Add empty cells for days before the first day of the month
        for (let i = 0; i < startingDayOfWeek; i++) {
            days.push(null);
        }

        // Add all days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            days.push(new Date(year, month, day));
        }

        return days;
    };

    const days = getDaysInMonth(currentMonth);

    const isDateDisabled = (date: Date) => {
        return date < today;
    };

    const isDateSelected = (date: Date) => {
        if (!selectedDate) return false;
        return (
            date.getDate() === selectedDate.getDate() &&
            date.getMonth() === selectedDate.getMonth() &&
            date.getFullYear() === selectedDate.getFullYear()
        );
    };

    const handleDateClick = (date: Date) => {
        if (!isDateDisabled(date)) {
            onDateSelect(date);
        }
    };

    const handleTimeSlotClick = (slotId: string) => {
        setSelectedTimeSlot(slotId);
        if (onTimeSlotSelect) {
            onTimeSlotSelect(slotId);
        }
    };

    const previousMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
    };

    const formatTime = (time: string) => {
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    return (
        <div className={styles.container}>
            <div className={styles.calendar}>
                <div className={styles.header}>
                    <button onClick={previousMonth} className={styles.navButton}>
                        <ChevronLeft className={styles.navIcon} />
                    </button>
                    <h3 className={styles.monthTitle}>
                        {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </h3>
                    <button onClick={nextMonth} className={styles.navButton}>
                        <ChevronRight className={styles.navIcon} />
                    </button>
                </div>

                <div className={styles.weekdays}>
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className={styles.weekday}>{day}</div>
                    ))}
                </div>

                <div className={styles.days}>
                    {days.map((day, index) => {
                        if (!day) {
                            return <div key={`empty-${index}`} className={styles.day} />;
                        }

                        const disabled = isDateDisabled(day);
                        const selected = isDateSelected(day);
                        const isToday = day.getTime() === today.getTime();

                        return (
                            <button
                                key={day.toISOString()}
                                onClick={() => handleDateClick(day)}
                                disabled={disabled}
                                className={`${styles.day} ${disabled ? styles.disabled : ''} ${selected ? styles.selected : ''} ${isToday ? styles.today : ''}`}
                            >
                                {day.getDate()}
                            </button>
                        );
                    })}
                </div>
            </div>

            {selectedDate && (
                <div className={styles.timeSlots}>
                    <h4 className={styles.timeSlotsTitle}>
                        <CalendarIcon className={styles.icon} />
                        Available Times for {selectedDate.toLocaleDateString()}
                    </h4>
                    {loading ? (
                        <div className={styles.loading}>Loading available slots...</div>
                    ) : availableSlots.length === 0 ? (
                        <div className={styles.noSlots}>
                            No available time slots for this date. Please select another date.
                        </div>
                    ) : (
                        <div className={styles.slotsGrid}>
                            {availableSlots.map(slot => (
                                <button
                                    key={slot.id}
                                    onClick={() => handleTimeSlotClick(slot.id)}
                                    disabled={!slot.isAvailable}
                                    className={`${styles.slot} ${selectedTimeSlot === slot.id ? styles.selected : ''} ${!slot.isAvailable ? styles.unavailable : ''}`}
                                >
                                    {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

