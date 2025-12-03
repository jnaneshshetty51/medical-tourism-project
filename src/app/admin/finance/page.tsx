'use client';

import { useState, useEffect } from 'react';
import FinancialAnalytics from '@/components/finance/FinancialAnalytics';
import { FinanceStats } from '@/components/finance/FinanceStats';
import { TransactionTable } from '@/components/finance/TransactionTable';
import { DollarSign, TrendingUp, AlertCircle, Download, Filter, Search } from 'lucide-react';
import styles from './finance.module.css';

interface FinanceData {
    totalRevenue: number;
    pendingPayments: number;
    totalRefunds: number;
    transactions: any[];
}

export default function FinancePage() {
    const [activeTab, setActiveTab] = useState<'overview' | 'analytics'>('overview');
    const [data, setData] = useState<FinanceData | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('all');

    useEffect(() => {
        fetchFinanceData();
    }, []);

    const fetchFinanceData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/finance');
            if (res.ok) {
                const json = await res.json();
                // Transform API response to match component expectations
                const payments = json.payments || [];
                const stats = json.stats || {};
                
                // Calculate refunds (assuming refunds have a specific type or status)
                const refunds = payments.filter((p: any) => 
                    p.type === 'REFUND' || p.status === 'REFUNDED'
                );
                const totalRefunds = refunds.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
                
                setData({
                    totalRevenue: stats.totalRevenue || 0,
                    pendingPayments: stats.pendingAmount || 0,
                    totalRefunds: totalRefunds,
                    transactions: payments.slice(0, 50) // Limit to last 50 transactions
                });
            }
        } catch (error) {
            console.error('Error fetching finance data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter transactions
    let filteredTransactions = data?.transactions || [];
    if (searchTerm) {
        filteredTransactions = filteredTransactions.filter(t =>
            t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (t.label && t.label.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }
    if (filterStatus !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.status === filterStatus);
    }

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <DollarSign className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>Finance Dashboard</h1>
                            <p className={styles.headerSubtitle}>Manage payments, track revenue, and analyze financial performance</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className={styles.tabs}>
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`${styles.tab} ${activeTab === 'overview' ? styles.active : ''}`}
                >
                    Overview
                </button>
                <button
                    onClick={() => setActiveTab('analytics')}
                    className={`${styles.tab} ${activeTab === 'analytics' ? styles.active : ''}`}
                >
                    Financial Analytics
                </button>
            </div>

            {/* Content */}
            <div className={styles.content}>
                {activeTab === 'overview' && (
                    <div className={styles.overviewContent}>
                        {loading ? (
                            <div className={styles.loadingState}>
                                <div className={styles.loadingSpinner}></div>
                                <p>Loading finance data...</p>
                            </div>
                        ) : data ? (
                            <>
                                {/* Stats Cards */}
                                <FinanceStats
                                    totalRevenue={data.totalRevenue}
                                    pendingPayments={data.pendingPayments}
                                    totalRefunds={data.totalRefunds}
                                />

                                {/* Transaction Table with Filters */}
                                <div className={styles.transactionsCard}>
                                    <div className={styles.transactionsHeader}>
                                        <h3 className={styles.transactionsTitle}>Recent Transactions</h3>
                                        <div className={styles.transactionsFilters}>
                                            <div className={styles.searchBox}>
                                                <Search className={styles.searchIcon} />
                                                <input
                                                    type="text"
                                                    placeholder="Search transactions..."
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                    className={styles.searchInput}
                                                />
                                            </div>
                                            <select
                                                value={filterStatus}
                                                onChange={(e) => setFilterStatus(e.target.value)}
                                                className={styles.statusFilter}
                                            >
                                                <option value="all">All Status</option>
                                                <option value="SUCCESS">Success</option>
                                                <option value="PENDING">Pending</option>
                                                <option value="FAILED">Failed</option>
                                            </select>
                                        </div>
                                    </div>
                                    <TransactionTable transactions={filteredTransactions} />
                                </div>
                            </>
                        ) : (
                            <div className={styles.emptyState}>
                                <AlertCircle className={styles.emptyIcon} />
                                <h3>No finance data available</h3>
                                <p>Unable to load finance data. Please try again later.</p>
                            </div>
                        )}
                    </div>
                )}
                {activeTab === 'analytics' && <FinancialAnalytics />}
            </div>
        </div>
    );
}
