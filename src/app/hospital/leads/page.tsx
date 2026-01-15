'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Users, Briefcase, FileText, UserCog,
  Calendar, FolderOpen, DollarSign, BarChart3, Settings,
  Search, Filter, Plus
} from 'lucide-react';
import { DashboardLayout, NavItem } from '@/components/layouts';
import styles from './page.module.css';

const hospitalNavItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', href: '/hospital/dashboard', icon: <LayoutDashboard size={18} /> },
  { id: 'leads', label: 'Leads', href: '/hospital/leads', icon: <Users size={18} />, badge: 8 },
  { id: 'cases', label: 'Cases', href: '/hospital/cases', icon: <Briefcase size={18} /> },
  { id: 'quotes', label: 'Quotes', href: '/hospital/quotes', icon: <FileText size={18} /> },
  { id: 'doctors', label: 'Doctors', href: '/hospital/doctors', icon: <UserCog size={18} /> },
  { id: 'schedule', label: 'Schedule', href: '/hospital/schedule', icon: <Calendar size={18} /> },
  { id: 'documents', label: 'Documents', href: '/hospital/documents', icon: <FolderOpen size={18} /> },
  { id: 'finance', label: 'Finance', href: '/hospital/finance', icon: <DollarSign size={18} /> },
  { id: 'analytics', label: 'Analytics', href: '/hospital/analytics', icon: <BarChart3 size={18} /> },
  { id: 'settings', label: 'Settings', href: '/hospital/settings', icon: <Settings size={18} /> },
];

interface Lead {
  id: string;
  patient: string;
  email: string;
  phone: string;
  treatment: string;
  source: string;
  status: 'new' | 'contacted' | 'qualified' | 'quote_sent' | 'converted' | 'lost';
  priority: 'high' | 'medium' | 'low';
  createdAt: string;
  lastActivity: string;
}

const MOCK_LEADS: Lead[] = [
  { id: '1', patient: 'John Doe', email: 'john@example.com', phone: '+1 555-0101', treatment: 'Knee Replacement', source: 'Website', status: 'new', priority: 'high', createdAt: '2026-01-07', lastActivity: '10 min ago' },
  { id: '2', patient: 'Maria Smith', email: 'maria@example.com', phone: '+1 555-0102', treatment: 'IVF Treatment', source: 'Referral', status: 'contacted', priority: 'high', createdAt: '2026-01-06', lastActivity: '2 hours ago' },
  { id: '3', patient: 'Ahmed Khan', email: 'ahmed@example.com', phone: '+971 50-123-4567', treatment: 'Cardiac Bypass', source: 'Google Ads', status: 'qualified', priority: 'high', createdAt: '2026-01-05', lastActivity: '4 hours ago' },
  { id: '4', patient: 'Sarah Johnson', email: 'sarah@example.com', phone: '+44 7911-123456', treatment: 'Hip Replacement', source: 'Website', status: 'quote_sent', priority: 'medium', createdAt: '2026-01-04', lastActivity: '1 day ago' },
  { id: '5', patient: 'Michael Brown', email: 'michael@example.com', phone: '+1 555-0105', treatment: 'Spine Surgery', source: 'Referral', status: 'new', priority: 'medium', createdAt: '2026-01-07', lastActivity: '30 min ago' },
  { id: '6', patient: 'Emily Chen', email: 'emily@example.com', phone: '+86 138-0000-1234', treatment: 'Dental Implants', source: 'Website', status: 'contacted', priority: 'low', createdAt: '2026-01-03', lastActivity: '6 hours ago' },
  { id: '7', patient: 'David Wilson', email: 'david@example.com', phone: '+1 555-0107', treatment: 'Cataract Surgery', source: 'Google Ads', status: 'qualified', priority: 'medium', createdAt: '2026-01-02', lastActivity: '8 hours ago' },
  { id: '8', patient: 'Lisa Anderson', email: 'lisa@example.com', phone: '+1 555-0108', treatment: 'Bariatric Surgery', source: 'Facebook', status: 'new', priority: 'high', createdAt: '2026-01-07', lastActivity: '5 min ago' },
];

export default function HospitalLeadsPage() {
  const router = useRouter();
  const [leads] = useState<Lead[]>(MOCK_LEADS);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filteredLeads = leads.filter(lead => {
    const matchesFilter = filter === 'all' || lead.status === filter;
    const matchesSearch = lead.patient.toLowerCase().includes(search.toLowerCase()) ||
      lead.treatment.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; class: string }> = {
      new: { label: 'New', class: styles.statusNew },
      contacted: { label: 'Contacted', class: styles.statusContacted },
      qualified: { label: 'Qualified', class: styles.statusQualified },
      quote_sent: { label: 'Quote Sent', class: styles.statusQuoteSent },
      converted: { label: 'Converted', class: styles.statusConverted },
      lost: { label: 'Lost', class: styles.statusLost },
    };
    return statusMap[status] || { label: status, class: '' };
  };

  const getPriorityBadge = (priority: string) => {
    const priorityMap: Record<string, string> = {
      high: styles.priorityHigh,
      medium: styles.priorityMedium,
      low: styles.priorityLow,
    };
    return priorityMap[priority] || '';
  };

  return (
    <DashboardLayout role="hospital" navItems={hospitalNavItems} title="Leads">
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h2>Lead Management</h2>
            <p>Manage and track your incoming leads</p>
          </div>
          <button className={styles.addBtn}>
            <Plus size={18} />
            Add Lead
          </button>
        </div>

        {/* Filters */}
        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search leads..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <div className={styles.filterTabs}>
            {['all', 'new', 'contacted', 'qualified', 'quote_sent'].map((f) => (
              <button
                key={f}
                className={`${styles.filterTab} ${filter === f ? styles.filterTabActive : ''}`}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? 'All' : f.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className={styles.statsRow}>
          <div className={styles.statBox}>
            <span className={styles.statValue}>{leads.length}</span>
            <span className={styles.statLabel}>Total Leads</span>
          </div>
          <div className={styles.statBox}>
            <span className={styles.statValue}>{leads.filter(l => l.status === 'new').length}</span>
            <span className={styles.statLabel}>New</span>
          </div>
          <div className={styles.statBox}>
            <span className={styles.statValue}>{leads.filter(l => l.priority === 'high').length}</span>
            <span className={styles.statLabel}>High Priority</span>
          </div>
          <div className={styles.statBox}>
            <span className={styles.statValue}>{leads.filter(l => l.status === 'converted').length}</span>
            <span className={styles.statLabel}>Converted</span>
          </div>
        </div>

        {/* Table */}
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Treatment</th>
                <th>Source</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Last Activity</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead) => (
                <tr key={lead.id} onClick={() => router.push(`/hospital/leads/${lead.id}`)}>
                  <td>
                    <div className={styles.patientCell}>
                      <strong>{lead.patient}</strong>
                      <span>{lead.email}</span>
                    </div>
                  </td>
                  <td>{lead.treatment}</td>
                  <td>{lead.source}</td>
                  <td>
                    <span className={`${styles.statusBadge} ${getStatusBadge(lead.status).class}`}>
                      {getStatusBadge(lead.status).label}
                    </span>
                  </td>
                  <td>
                    <span className={`${styles.priorityBadge} ${getPriorityBadge(lead.priority)}`}>
                      {lead.priority}
                    </span>
                  </td>
                  <td className={styles.timeCell}>{lead.lastActivity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
