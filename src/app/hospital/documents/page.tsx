'use client';

import { useState } from 'react';
import { LayoutDashboard, Users, Briefcase, FileText, UserCog, Calendar, FolderOpen, DollarSign, BarChart3, Settings, Search, Upload, Download, FileIcon, Image, File } from 'lucide-react';
import { DashboardLayout, NavItem } from '@/components/layouts';
import styles from './page.module.css';

const hospitalNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/hospital/dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'leads', label: 'Leads', href: '/hospital/leads', icon: <Users size={18} /> },
    { id: 'cases', label: 'Cases', href: '/hospital/cases', icon: <Briefcase size={18} /> },
    { id: 'quotes', label: 'Quotes', href: '/hospital/quotes', icon: <FileText size={18} /> },
    { id: 'doctors', label: 'Doctors', href: '/hospital/doctors', icon: <UserCog size={18} /> },
    { id: 'schedule', label: 'Schedule', href: '/hospital/schedule', icon: <Calendar size={18} /> },
    { id: 'documents', label: 'Documents', href: '/hospital/documents', icon: <FolderOpen size={18} />, badge: 24 },
    { id: 'finance', label: 'Finance', href: '/hospital/finance', icon: <DollarSign size={18} /> },
    { id: 'analytics', label: 'Analytics', href: '/hospital/analytics', icon: <BarChart3 size={18} /> },
    { id: 'settings', label: 'Settings', href: '/hospital/settings', icon: <Settings size={18} /> },
];

interface Document {
    id: string;
    name: string;
    type: 'pdf' | 'image' | 'doc';
    size: string;
    patient: string;
    caseRef: string;
    uploadedAt: string;
    category: 'medical_report' | 'prescription' | 'consent' | 'imaging' | 'lab_result' | 'other';
}

const MOCK_DOCUMENTS: Document[] = [
    { id: '1', name: 'MRI Scan Report.pdf', type: 'pdf', size: '2.4 MB', patient: 'John Doe', caseRef: 'C-2026-001', uploadedAt: '2026-01-07', category: 'imaging' },
    { id: '2', name: 'Blood Test Results.pdf', type: 'pdf', size: '1.1 MB', patient: 'Maria Smith', caseRef: 'C-2026-002', uploadedAt: '2026-01-06', category: 'lab_result' },
    { id: '3', name: 'Consent Form.pdf', type: 'pdf', size: '0.5 MB', patient: 'Ahmed Khan', caseRef: 'C-2026-003', uploadedAt: '2026-01-05', category: 'consent' },
    { id: '4', name: 'X-Ray Image.jpg', type: 'image', size: '3.2 MB', patient: 'Sarah Johnson', caseRef: 'C-2026-004', uploadedAt: '2026-01-05', category: 'imaging' },
    { id: '5', name: 'Prescription.pdf', type: 'pdf', size: '0.3 MB', patient: 'Michael Brown', caseRef: 'C-2026-005', uploadedAt: '2026-01-04', category: 'prescription' },
    { id: '6', name: 'ECG Report.pdf', type: 'pdf', size: '1.8 MB', patient: 'David Wilson', caseRef: 'C-2025-098', uploadedAt: '2026-01-03', category: 'medical_report' },
    { id: '7', name: 'Ultrasound Scan.jpg', type: 'image', size: '2.9 MB', patient: 'Emily Chen', caseRef: 'C-2026-006', uploadedAt: '2026-01-02', category: 'imaging' },
    { id: '8', name: 'Surgical Notes.docx', type: 'doc', size: '0.8 MB', patient: 'Lisa Anderson', caseRef: 'C-2026-007', uploadedAt: '2026-01-01', category: 'medical_report' },
];

export default function HospitalDocumentsPage() {
    const [documents] = useState<Document[]>(MOCK_DOCUMENTS);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');

    const filteredDocs = documents.filter(d => {
        const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.patient.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = categoryFilter === 'all' || d.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    const getFileIcon = (type: string) => {
        const icons: Record<string, JSX.Element> = { pdf: <File size={20} className={styles.iconPdf} />, image: <Image size={20} className={styles.iconImage} />, doc: <FileIcon size={20} className={styles.iconDoc} /> };
        return icons[type] || <File size={20} />;
    };

    const totalSize = documents.reduce((sum, d) => sum + parseFloat(d.size), 0);

    return (
        <DashboardLayout role="hospital" navItems={hospitalNavItems} title="Documents">
            <div className={styles.container}>
                <div className={styles.header}>
                    <div><h2>Document Management</h2><p>Manage patient documents and medical records</p></div>
                    <button className={styles.uploadBtn}><Upload size={18} />Upload Document</button>
                </div>

                <div className={styles.statsRow}>
                    <div className={styles.statBox}><span className={styles.statValue}>{documents.length}</span><span className={styles.statLabel}>Total Documents</span></div>
                    <div className={styles.statBox}><span className={styles.statValue}>{documents.filter(d => d.category === 'imaging').length}</span><span className={styles.statLabel}>Imaging</span></div>
                    <div className={styles.statBox}><span className={styles.statValue}>{documents.filter(d => d.category === 'lab_result').length}</span><span className={styles.statLabel}>Lab Results</span></div>
                    <div className={styles.statBox}><span className={styles.statValue}>{totalSize.toFixed(1)} MB</span><span className={styles.statLabel}>Total Size</span></div>
                </div>

                <div className={styles.filters}>
                    <div className={styles.searchBox}>
                        <Search size={16} className={styles.searchIcon} />
                        <input type="text" placeholder="Search documents..." value={search} onChange={(e) => setSearch(e.target.value)} className={styles.searchInput} />
                    </div>
                    <div className={styles.filterTabs}>
                        {['all', 'imaging', 'lab_result', 'medical_report', 'consent', 'prescription'].map((f) => (
                            <button key={f} className={`${styles.filterTab} ${categoryFilter === f ? styles.filterTabActive : ''}`} onClick={() => setCategoryFilter(f)}>{f === 'all' ? 'All' : f.replace('_', ' ')}</button>
                        ))}
                    </div>
                </div>

                <div className={styles.documentList}>
                    {filteredDocs.map((doc) => (
                        <div key={doc.id} className={styles.documentCard}>
                            <div className={styles.docIcon}>{getFileIcon(doc.type)}</div>
                            <div className={styles.docInfo}>
                                <h4>{doc.name}</h4>
                                <p>Patient: {doc.patient} • Case: {doc.caseRef}</p>
                            </div>
                            <div className={styles.docMeta}>
                                <span className={styles.docSize}>{doc.size}</span>
                                <span className={styles.docDate}>{doc.uploadedAt}</span>
                            </div>
                            <button className={styles.downloadBtn}><Download size={16} /></button>
                        </div>
                    ))}
                </div>
            </div>
        </DashboardLayout>
    );
}
