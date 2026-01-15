'use client';

import { useState } from 'react';
import {
    Calendar as CalendarIcon,
    ChevronLeft,
    ChevronRight,
    Clock,
    Filter,
    Plus,
    Stethoscope,
    Users
} from 'lucide-react';
import styles from './schedule.module.css';

interface CalendarEvent {
    id: string;
    title: string;
    type: 'SURGERY' | 'CONSULTATION' | 'ADMISSION';
    time: string;
    patient: string;
    doctor: string;
    day: number;
}

interface StaffMember {
    id: string;
    name: string;
    role: string;
    status: 'AVAILABLE' | 'IN_SURGERY' | 'OFF_DUTY';
    initials: string;
}

const MOCK_EVENTS: CalendarEvent[] = [
    { id: '1', title: 'Knee Replacement', type: 'SURGERY', time: '09:00', patient: 'John Doe', doctor: 'Dr. Smith', day: 15 },
    { id: '2', title: 'Initial Consult', type: 'CONSULTATION', time: '11:00', patient: 'Sarah Lee', doctor: 'Dr. Wong', day: 15 },
    { id: '3', title: 'Admit: Cardiac Case', type: 'ADMISSION', time: '14:00', patient: 'Mike Brown', doctor: 'Dr. Lopez', day: 16 },
    { id: '4', title: 'Rhinoplasty', type: 'SURGERY', time: '10:00', patient: 'Fatima', doctor: 'Dr. Smith', day: 18 },
];

const MOCK_STAFF: StaffMember[] = [
    { id: '1', name: 'Dr. James Smith', role: 'Orthopedic Surgeon', status: 'IN_SURGERY', initials: 'JS' },
    { id: '2', name: 'Dr. Elena Wong', role: 'Cardiologist', status: 'AVAILABLE', initials: 'EW' },
    { id: '3', name: 'Dr. Marco Lopez', role: 'General Surgeon', status: 'OFF_DUTY', initials: 'ML' },
    { id: '4', name: 'Sarah Connor', role: 'Head Nurse', status: 'AVAILABLE', initials: 'SC' },
];

export default function SchedulePage() {
    const [view, setView] = useState<'MONTH' | 'WEEK' | 'DAY'>('MONTH');
    const [currentMonth, setCurrentMonth] = useState('March 2024');

    // Generating calendar grid (simplified for mock)
    const days = Array.from({ length: 35 }, (_, i) => {
        const dayNum = i - 2; // Offset to start mid-week
        return dayNum > 0 && dayNum <= 31 ? dayNum : null;
    });

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Operations Center</h1>
                    <p className="text-slate-500">Manage surgeries, appointments, and staff resources.</p>
                </div>
                <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm">
                    <Plus size={20} />
                    Schedule Procedure
                </button>
            </div>

            <div className={styles.layoutGrid}>
                {/* Main Calendar View */}
                <div className={styles.calendarCard}>
                    <div className={styles.calendarHeader}>
                        <div className={styles.calendarControls}>
                            <button className={styles.controlBtn}><ChevronLeft size={20} /></button>
                            <span className={styles.currentMonth}>{currentMonth}</span>
                            <button className={styles.controlBtn}><ChevronRight size={20} /></button>
                        </div>

                        <div className="flex gap-2">
                            <div className={styles.viewToggle}>
                                <button
                                    className={`${styles.toggleOption} ${view === 'MONTH' ? styles.activeOption : ''}`}
                                    onClick={() => setView('MONTH')}
                                >
                                    Month
                                </button>
                                <button
                                    className={`${styles.toggleOption} ${view === 'WEEK' ? styles.activeOption : ''}`}
                                    onClick={() => setView('WEEK')}
                                >
                                    Week
                                </button>
                                <button
                                    className={`${styles.toggleOption} ${view === 'DAY' ? styles.activeOption : ''}`}
                                    onClick={() => setView('DAY')}
                                >
                                    Day
                                </button>
                            </div>
                            <button className={styles.controlBtn}>
                                <Filter size={18} />
                            </button>
                        </div>
                    </div>

                    <div className={styles.calendarGrid}>
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className={styles.dayHeader}>{day}</div>
                        ))}
                        {days.map((day, idx) => {
                            const dayEvents = day ? MOCK_EVENTS.filter(e => e.day === day) : [];
                            return (
                                <div key={idx} className={`${styles.dayCell} ${day === 15 ? styles.today : ''}`}>
                                    {day && <span className={styles.dayNumber}>{day}</span>}
                                    {dayEvents.map(event => (
                                        <div key={event.id} className={`${styles.event} ${styles['event' + event.type]}`}>
                                            <strong>{event.time}</strong> {event.title}
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* operations Side Panel */}
                <div className={styles.sidePanel}>
                    {/* Staff On Duty */}
                    <div className={styles.panelCard}>
                        <div className={styles.panelTitle}>
                            <Users size={20} className="text-indigo-600" />
                            Staff on Duty
                        </div>
                        <div className={styles.staffList}>
                            {MOCK_STAFF.map(staff => (
                                <div key={staff.id} className={styles.staffItem}>
                                    <div className={styles.avatar}>{staff.initials}</div>
                                    <div className={styles.staffInfo}>
                                        <div className={styles.staffName}>{staff.name}</div>
                                        <div className={styles.staffRole}>{staff.role}</div>
                                    </div>
                                    <div className={`${styles.statusDot} ${styles[staff.status === 'AVAILABLE' ? 'available' : staff.status === 'IN_SURGERY' ? 'inSurgery' : 'offDuty']}`} />
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-4 text-sm text-indigo-600 font-medium hover:underline">
                            View Roster
                        </button>
                    </div>

                    {/* Resources */}
                    <div className={styles.panelCard}>
                        <div className={styles.panelTitle}>
                            <Stethoscope size={20} className="text-blue-600" />
                            Resource Status
                        </div>
                        <div className="space-y-4">
                            <div>
                                <div className={styles.resourceItem}>
                                    <span className="text-slate-600">Operating Rooms</span>
                                    <span className="font-bold text-slate-800">3 / 5 In Use</span>
                                </div>
                                <div className={styles.resourceBar}>
                                    <div className={styles.resourceFill} style={{ width: '60%', backgroundColor: '#ef4444' }} />
                                </div>
                            </div>
                            <div>
                                <div className={styles.resourceItem}>
                                    <span className="text-slate-600">ICU Beds</span>
                                    <span className="font-bold text-slate-800">8 / 12 Occupied</span>
                                </div>
                                <div className={styles.resourceBar}>
                                    <div className={styles.resourceFill} style={{ width: '66%', backgroundColor: '#f59e0b' }} />
                                </div>
                            </div>
                            <div>
                                <div className={styles.resourceItem}>
                                    <span className="text-slate-600">Ward Beds</span>
                                    <span className="font-bold text-slate-800">42 / 50 Occupied</span>
                                </div>
                                <div className={styles.resourceBar}>
                                    <div className={styles.resourceFill} style={{ width: '84%', backgroundColor: '#3b82f6' }} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
