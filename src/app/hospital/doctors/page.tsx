'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, Users, Briefcase, FileText, UserCog, Calendar, FolderOpen, DollarSign, BarChart3, Settings, Search, Plus, Star } from 'lucide-react';
import { DashboardLayout, NavItem } from '@/components/layouts';
import styles from './page.module.css';

const hospitalNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/hospital/dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'leads', label: 'Leads', href: '/hospital/leads', icon: <Users size={18} /> },
    { id: 'cases', label: 'Cases', href: '/hospital/cases', icon: <Briefcase size={18} /> },
    { id: 'quotes', label: 'Quotes', href: '/hospital/quotes', icon: <FileText size={18} /> },
    { id: 'doctors', label: 'Doctors', href: '/hospital/doctors', icon: <UserCog size={18} />, badge: 15 },
    { id: 'schedule', label: 'Schedule', href: '/hospital/schedule', icon: <Calendar size={18} /> },
    { id: 'documents', label: 'Documents', href: '/hospital/documents', icon: <FolderOpen size={18} /> },
    { id: 'finance', label: 'Finance', href: '/hospital/finance', icon: <DollarSign size={18} /> },
    { id: 'analytics', label: 'Analytics', href: '/hospital/analytics', icon: <BarChart3 size={18} /> },
    { id: 'settings', label: 'Settings', href: '/hospital/settings', icon: <Settings size={18} /> },
];

interface Doctor {
    id: string;
    name: string;
    title: string;
    specialization: string;
    experience: number;
    rating: number;
    activeCases: number;
    status: 'available' | 'busy' | 'on_leave';
    email: string;
    phone: string;
}

const MOCK_DOCTORS: Doctor[] = [
    { id: '1', name: 'Dr. Rajesh Sharma', title: 'Senior Consultant', specialization: 'Orthopedics', experience: 18, rating: 4.9, activeCases: 5, status: 'available', email: 'sharma@hospital.com', phone: '+91 98765-43210' },
    { id: '2', name: 'Dr. Priya Patel', title: 'Consultant', specialization: 'Fertility & IVF', experience: 12, rating: 4.8, activeCases: 8, status: 'busy', email: 'patel@hospital.com', phone: '+91 98765-43211' },
    { id: '3', name: 'Dr. Vikram Reddy', title: 'Chief Surgeon', specialization: 'Cardiac Surgery', experience: 22, rating: 4.95, activeCases: 3, status: 'available', email: 'reddy@hospital.com', phone: '+91 98765-43212' },
    { id: '4', name: 'Dr. Anita Gupta', title: 'Senior Consultant', specialization: 'Neurosurgery', experience: 15, rating: 4.7, activeCases: 4, status: 'busy', email: 'gupta@hospital.com', phone: '+91 98765-43213' },
    { id: '5', name: 'Dr. Suresh Kumar', title: 'Consultant', specialization: 'Dental Surgery', experience: 10, rating: 4.6, activeCases: 6, status: 'available', email: 'kumar@hospital.com', phone: '+91 98765-43214' },
    { id: '6', name: 'Dr. Meera Rao', title: 'Senior Consultant', specialization: 'Ophthalmology', experience: 14, rating: 4.75, activeCases: 7, status: 'available', email: 'rao@hospital.com', phone: '+91 98765-43215' },
    { id: '7', name: 'Dr. Karan Singh', title: 'Chief Surgeon', specialization: 'Bariatric Surgery', experience: 16, rating: 4.8, activeCases: 2, status: 'on_leave', email: 'singh@hospital.com', phone: '+91 98765-43216' },
    { id: '8', name: 'Dr. Pooja Verma', title: 'Consultant', specialization: 'Plastic Surgery', experience: 8, rating: 4.5, activeCases: 5, status: 'available', email: 'verma@hospital.com', phone: '+91 98765-43217' },
    { id: '9', name: 'Dr. Arun Joshi', title: 'Senior Consultant', specialization: 'Urology', experience: 20, rating: 4.85, activeCases: 4, status: 'busy', email: 'joshi@hospital.com', phone: '+91 98765-43218' },
    { id: '10', name: 'Dr. Sneha Mehta', title: 'Consultant', specialization: 'Oncology', experience: 11, rating: 4.7, activeCases: 6, status: 'available', email: 'mehta@hospital.com', phone: '+91 98765-43219' },
    { id: '11', name: 'Dr. Ravi Iyer', title: 'Senior Consultant', specialization: 'Gastroenterology', experience: 17, rating: 4.65, activeCases: 3, status: 'available', email: 'iyer@hospital.com', phone: '+91 98765-43220' },
    { id: '12', name: 'Dr. Nisha Kapoor', title: 'Consultant', specialization: 'Dermatology', experience: 9, rating: 4.55, activeCases: 8, status: 'busy', email: 'kapoor@hospital.com', phone: '+91 98765-43221' },
    { id: '13', name: 'Dr. Amit Choudhary', title: 'Chief Surgeon', specialization: 'Liver Transplant', experience: 25, rating: 4.98, activeCases: 2, status: 'available', email: 'choudhary@hospital.com', phone: '+91 98765-43222' },
    { id: '14', name: 'Dr. Kavita Saxena', title: 'Consultant', specialization: 'Pulmonology', experience: 13, rating: 4.6, activeCases: 5, status: 'available', email: 'saxena@hospital.com', phone: '+91 98765-43223' },
    { id: '15', name: 'Dr. Nitin Malhotra', title: 'Senior Consultant', specialization: 'Spine Surgery', experience: 19, rating: 4.88, activeCases: 4, status: 'busy', email: 'malhotra@hospital.com', phone: '+91 98765-43224' },
];

export default function HospitalDoctorsPage() {
    const router = useRouter();
    const [doctors] = useState<Doctor[]>(MOCK_DOCTORS);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const filteredDoctors = doctors.filter(d => {
        const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.specialization.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusClass = (status: string) => {
        const map: Record<string, string> = { available: styles.statusAvailable, busy: styles.statusBusy, on_leave: styles.statusOnLeave };
        return map[status] || '';
    };

    return (
        <DashboardLayout role="hospital" navItems={hospitalNavItems} title="Doctors">
            <div className={styles.container}>
                <div className={styles.header}>
                    <div><h2>Doctor Directory</h2><p>Manage your medical team</p></div>
                    <button className={styles.addBtn}><Plus size={18} />Add Doctor</button>
                </div>

                <div className={styles.statsRow}>
                    <div className={styles.statBox}><span className={styles.statValue}>{doctors.length}</span><span className={styles.statLabel}>Total Doctors</span></div>
                    <div className={styles.statBox}><span className={styles.statValue}>{doctors.filter(d => d.status === 'available').length}</span><span className={styles.statLabel}>Available</span></div>
                    <div className={styles.statBox}><span className={styles.statValue}>{doctors.reduce((sum, d) => sum + d.activeCases, 0)}</span><span className={styles.statLabel}>Active Cases</span></div>
                    <div className={styles.statBox}><span className={styles.statValue}>{(doctors.reduce((sum, d) => sum + d.rating, 0) / doctors.length).toFixed(1)}</span><span className={styles.statLabel}>Avg Rating</span></div>
                </div>

                <div className={styles.filters}>
                    <div className={styles.searchBox}>
                        <Search size={16} className={styles.searchIcon} />
                        <input type="text" placeholder="Search doctors..." value={search} onChange={(e) => setSearch(e.target.value)} className={styles.searchInput} />
                    </div>
                    <div className={styles.filterTabs}>
                        {['all', 'available', 'busy', 'on_leave'].map((f) => (
                            <button key={f} className={`${styles.filterTab} ${statusFilter === f ? styles.filterTabActive : ''}`} onClick={() => setStatusFilter(f)}>{f === 'all' ? 'All' : f.replace('_', ' ')}</button>
                        ))}
                    </div>
                </div>

                <div className={styles.doctorGrid}>
                    {filteredDoctors.map((d) => (
                        <div key={d.id} className={styles.doctorCard}>
                            <div className={styles.doctorHeader}>
                                <div className={styles.avatar}>{d.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</div>
                                <div className={styles.doctorInfo}>
                                    <h4>{d.name}</h4>
                                    <span>{d.title}</span>
                                </div>
                                <span className={`${styles.statusDot} ${getStatusClass(d.status)}`} />
                            </div>
                            <div className={styles.doctorMeta}>
                                <div className={styles.metaItem}><span className={styles.metaLabel}>Specialization</span><span className={styles.metaValue}>{d.specialization}</span></div>
                                <div className={styles.metaItem}><span className={styles.metaLabel}>Experience</span><span className={styles.metaValue}>{d.experience} years</span></div>
                                <div className={styles.metaItem}><span className={styles.metaLabel}>Active Cases</span><span className={styles.metaValue}>{d.activeCases}</span></div>
                                <div className={styles.metaItem}><span className={styles.metaLabel}>Rating</span><span className={styles.ratingValue}><Star size={14} fill="#f59e0b" stroke="#f59e0b" />{d.rating}</span></div>
                            </div>
                            <div className={styles.doctorActions}>
                                <button className={styles.viewBtn}>View Profile</button>
                                <button className={styles.assignBtn}>Assign Case</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </DashboardLayout>
    );
}
