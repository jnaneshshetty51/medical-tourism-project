'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './finance.module.css';

interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: string;
  paymentMethod?: string;
  receiptNumber?: string;
  paidDate?: string;
  dueDate?: string;
  refundAmount?: number;
  platformFee?: number;
  hospitalShare?: number;
  agingDays: number;
  isOverdue: boolean;
  case: {
    id: string;
    patient: {
      name: string;
      email: string;
    };
  };
  createdAt: string;
}

interface Summary {
  totalRevenue: number;
  paidAmount: number;
  pendingAmount: number;
  refundedAmount: number;
  totalPayments: number;
  paidCount: number;
  pendingCount: number;
  overdueCount: number;
}

interface FinancialSummary {
  month: number;
  year: number;
  totalRevenue: number;
  paidAmount: number;
  pendingAmount: number;
  refundedAmount: number;
  totalCommission: number;
  commissionPaid: number;
  commissionPending: number;
  averagePayment: number;
  paymentMethodBreakdown: Record<string, number>;
  statusBreakdown: Record<string, number>;
}

export default function FinancePage() {
  const router = useRouter();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [financialSummary, setFinancialSummary] = useState<FinancialSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'payments' | 'aging' | 'commissions'>('overview');
  const [filter, setFilter] = useState({ status: '', paymentMethod: '' });

  // Refund form
  const [showRefundForm, setShowRefundForm] = useState(false);
  const [refundForm, setRefundForm] = useState({
    paymentId: '',
    refundAmount: '',
    refundReason: '',
  });

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    fetchPayments();
    fetchFinancialSummary();
  }, [filter]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter.status) params.append('status', filter.status);
      if (filter.paymentMethod) params.append('paymentMethod', filter.paymentMethod);

      const response = await fetch(`/api/hospital/finance/payments?${params}`);
      const data = await response.json();

      if (response.ok) {
        setPayments(data.payments || []);
        setSummary(data.summary);
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFinancialSummary = async () => {
    try {
      const response = await fetch(
        `/api/hospital/finance/summary?month=${currentMonth}&year=${currentYear}`
      );
      const data = await response.json();

      if (response.ok) {
        setFinancialSummary(data.summary);
      }
    } catch (error) {
      console.error('Error fetching financial summary:', error);
    }
  };

  const handleProcessRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/hospital/finance/refunds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(refundForm),
      });

      if (response.ok) {
        alert('Refund processed successfully!');
        setShowRefundForm(false);
        setRefundForm({ paymentId: '', refundAmount: '', refundReason: '' });
        fetchPayments();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to process refund');
      }
    } catch (error) {
      console.error('Error processing refund:', error);
      alert('Failed to process refund');
    }
  };

  const handleGenerateReceipt = (paymentId: string) => {
    window.open(`/api/hospital/finance/receipts/${paymentId}`, '_blank');
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const overduePayments = payments.filter((p) => p.isOverdue);
  const agingGroups = {
    current: payments.filter((p) => p.agingDays <= 0),
    overdue30: payments.filter((p) => p.agingDays > 0 && p.agingDays <= 30),
    overdue60: payments.filter((p) => p.agingDays > 30 && p.agingDays <= 60),
    overdue90: payments.filter((p) => p.agingDays > 60),
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Financial Management</h1>
          <p className={styles.subtitle}>Payment tracking, reconciliation & reporting</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.exportButton}>📊 Export Report</button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>💰</div>
          <div className={styles.statValue}>{formatCurrency(summary?.totalRevenue || 0)}</div>
          <div className={styles.statLabel}>Total Revenue</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>✅</div>
          <div className={`${styles.statValue} ${styles.success}`}>
            {formatCurrency(summary?.paidAmount || 0)}
          </div>
          <div className={styles.statLabel}>Paid ({summary?.paidCount || 0})</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>⏳</div>
          <div className={`${styles.statValue} ${styles.warning}`}>
            {formatCurrency(summary?.pendingAmount || 0)}
          </div>
          <div className={styles.statLabel}>Pending ({summary?.pendingCount || 0})</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>⚠️</div>
          <div className={`${styles.statValue} ${styles.danger}`}>
            {summary?.overdueCount || 0}
          </div>
          <div className={styles.statLabel}>Overdue Payments</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>↩️</div>
          <div className={styles.statValue}>{formatCurrency(summary?.refundedAmount || 0)}</div>
          <div className={styles.statLabel}>Refunded</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>💵</div>
          <div className={styles.statValue}>
            {formatCurrency(financialSummary?.averagePayment || 0)}
          </div>
          <div className={styles.statLabel}>Avg Payment</div>
        </div>
      </div>

      {/* Monthly Summary */}
      {financialSummary && (
        <div className={styles.monthlySummary}>
          <h2>
            Monthly Summary - {new Date(currentYear, currentMonth - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
          <div className={styles.summaryGrid}>
            <div className={styles.summaryItem}>
              <div className={styles.summaryLabel}>Total Payments</div>
              <div className={styles.summaryValue}>{financialSummary.totalRevenue.toFixed(2)}</div>
            </div>
            <div className={styles.summaryItem}>
              <div className={styles.summaryLabel}>Commission</div>
              <div className={styles.summaryValue}>
                {financialSummary.totalCommission.toFixed(2)}
              </div>
            </div>
            <div className={styles.summaryItem}>
              <div className={styles.summaryLabel}>Commission Paid</div>
              <div className={styles.summaryValue}>
                {financialSummary.commissionPaid.toFixed(2)}
              </div>
            </div>
            <div className={styles.summaryItem}>
              <div className={styles.summaryLabel}>Commission Pending</div>
              <div className={styles.summaryValue}>
                {financialSummary.commissionPending.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Payment Method Breakdown */}
          {financialSummary.paymentMethodBreakdown && Object.keys(financialSummary.paymentMethodBreakdown).length > 0 && (
            <div className={styles.breakdown}>
              <h3>Payment Method Breakdown</h3>
              <div className={styles.breakdownGrid}>
                {Object.entries(financialSummary.paymentMethodBreakdown).map(([method, amount]) => (
                  <div key={method} className={styles.breakdownItem}>
                    <span className={styles.breakdownMethod}>{method}</span>
                    <span className={styles.breakdownAmount}>{formatCurrency(amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Refund Form */}
      {showRefundForm && (
        <form onSubmit={handleProcessRefund} className={styles.form}>
          <h2>Process Refund</h2>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Payment ID *</label>
              <input
                type="text"
                value={refundForm.paymentId}
                onChange={(e) => setRefundForm({ ...refundForm, paymentId: e.target.value })}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label>Refund Amount *</label>
              <input
                type="number"
                step="0.01"
                value={refundForm.refundAmount}
                onChange={(e) => setRefundForm({ ...refundForm, refundAmount: e.target.value })}
                required
              />
            </div>
            <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
              <label>Refund Reason *</label>
              <textarea
                value={refundForm.refundReason}
                onChange={(e) => setRefundForm({ ...refundForm, refundReason: e.target.value })}
                rows={3}
                required
              />
            </div>
          </div>
          <div className={styles.formActions}>
            <button type="submit" className={styles.submitButton}>
              Process Refund
            </button>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => setShowRefundForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'overview' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'payments' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          💳 All Payments
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'aging' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('aging')}
        >
          ⏰ Aging Report
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'commissions' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('commissions')}
        >
          💵 Commissions
        </button>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* Payments Tab */}
        {(activeTab === 'overview' || activeTab === 'payments') && (
          <>
            {/* Filters */}
            <div className={styles.filters}>
              <div className={styles.filterGroup}>
                <label>Status</label>
                <select
                  value={filter.status}
                  onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                >
                  <option value="">All</option>
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid</option>
                  <option value="FAILED">Failed</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>Payment Method</label>
                <select
                  value={filter.paymentMethod}
                  onChange={(e) => setFilter({ ...filter, paymentMethod: e.target.value })}
                >
                  <option value="">All</option>
                  <option value="CREDIT_CARD">Credit Card</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="PAYPAL">PayPal</option>
                  <option value="INSURANCE">Insurance</option>
                  <option value="CASH">Cash</option>
                </select>
              </div>

              <button
                className={styles.refundButton}
                onClick={() => setShowRefundForm(!showRefundForm)}
              >
                {showRefundForm ? 'Cancel' : '↩️ Process Refund'}
              </button>
            </div>

            {/* Payments List */}
            <div className={styles.paymentsList}>
              {payments.map((payment) => (
                <div key={payment.id} className={styles.paymentCard}>
                  <div className={styles.paymentHeader}>
                    <div>
                      <h3>{formatCurrency(payment.amount, payment.currency)}</h3>
                      <div className={styles.patientName}>{payment.case.patient.name}</div>
                      {payment.receiptNumber && (
                        <div className={styles.receiptNumber}>Receipt: {payment.receiptNumber}</div>
                      )}
                    </div>
                    <div className={styles.badges}>
                      <span
                        className={`${styles.statusBadge} ${
                          styles[payment.status.toLowerCase()]
                        }`}
                      >
                        {payment.status}
                      </span>
                      {payment.isOverdue && (
                        <span className={styles.overdueBadge}>
                          ⚠️ {payment.agingDays}d overdue
                        </span>
                      )}
                      {payment.refundAmount && payment.refundAmount > 0 && (
                        <span className={styles.refundedBadge}>
                          ↩️ {formatCurrency(payment.refundAmount)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className={styles.paymentDetails}>
                    {payment.paymentMethod && (
                      <div className={styles.detail}>
                        <span className={styles.detailLabel}>Method:</span>
                        <span>{payment.paymentMethod}</span>
                      </div>
                    )}
                    {payment.paidDate && (
                      <div className={styles.detail}>
                        <span className={styles.detailLabel}>Paid:</span>
                        <span>{new Date(payment.paidDate).toLocaleDateString()}</span>
                      </div>
                    )}
                    {payment.platformFee && (
                      <div className={styles.detail}>
                        <span className={styles.detailLabel}>Commission:</span>
                        <span>{formatCurrency(payment.platformFee)}</span>
                      </div>
                    )}
                    {payment.hospitalShare && (
                      <div className={styles.detail}>
                        <span className={styles.detailLabel}>Hospital Share:</span>
                        <span className={styles.highlight}>
                          {formatCurrency(payment.hospitalShare)}
                        </span>
                      </div>
                    )}
                  </div>

                  {payment.status === 'PAID' && payment.receiptNumber && (
                    <div className={styles.paymentActions}>
                      <button
                        className={styles.receiptButton}
                        onClick={() => handleGenerateReceipt(payment.id)}
                      >
                        📄 View Receipt
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {payments.length === 0 && (
                <div className={styles.empty}>
                  <p>No payments found</p>
                </div>
              )}
            </div>
          </>
        )}

        {/* Aging Report Tab */}
        {activeTab === 'aging' && (
          <div className={styles.agingReport}>
            <h2>Outstanding Payment Aging Report</h2>
            <div className={styles.agingGrid}>
              <div className={styles.agingGroup}>
                <h3>Current (0-30 days)</h3>
                <div className={styles.agingValue}>{agingGroups.current.length} payments</div>
                <div className={styles.agingAmount}>
                  {formatCurrency(
                    agingGroups.current.reduce((sum, p) => sum + p.amount, 0)
                  )}
                </div>
              </div>
              <div className={styles.agingGroup}>
                <h3>31-60 days</h3>
                <div className={styles.agingValue}>{agingGroups.overdue30.length} payments</div>
                <div className={styles.agingAmount}>
                  {formatCurrency(
                    agingGroups.overdue30.reduce((sum, p) => sum + p.amount, 0)
                  )}
                </div>
              </div>
              <div className={styles.agingGroup}>
                <h3>61-90 days</h3>
                <div className={styles.agingValue}>{agingGroups.overdue60.length} payments</div>
                <div className={styles.agingAmount}>
                  {formatCurrency(
                    agingGroups.overdue60.reduce((sum, p) => sum + p.amount, 0)
                  )}
                </div>
              </div>
              <div className={`${styles.agingGroup} ${styles.critical}`}>
                <h3>90+ days</h3>
                <div className={styles.agingValue}>{agingGroups.overdue90.length} payments</div>
                <div className={styles.agingAmount}>
                  {formatCurrency(
                    agingGroups.overdue90.reduce((sum, p) => sum + p.amount, 0)
                  )}
                </div>
              </div>
            </div>

            {/* Overdue Payments List */}
            {overduePayments.length > 0 && (
              <div className={styles.overdueList}>
                <h3>Overdue Payments</h3>
                {overduePayments.map((payment) => (
                  <div key={payment.id} className={styles.overdueItem}>
                    <div>
                      <strong>{payment.case.patient.name}</strong>
                      <span className={styles.overdueAmount}>
                        {formatCurrency(payment.amount)}
                      </span>
                    </div>
                    <span className={styles.overduedays}>{payment.agingDays} days overdue</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Commissions Tab */}
        {activeTab === 'commissions' && (
          <div className={styles.commissionsSection}>
            <h2>Commission Tracking</h2>
            <div className={styles.commissionsGrid}>
              <div className={styles.commissionCard}>
                <div className={styles.commissionLabel}>Total Commission</div>
                <div className={styles.commissionValue}>
                  {formatCurrency(financialSummary?.totalCommission || 0)}
                </div>
              </div>
              <div className={styles.commissionCard}>
                <div className={styles.commissionLabel}>Paid</div>
                <div className={`${styles.commissionValue} ${styles.success}`}>
                  {formatCurrency(financialSummary?.commissionPaid || 0)}
                </div>
              </div>
              <div className={styles.commissionCard}>
                <div className={styles.commissionLabel}>Pending</div>
                <div className={`${styles.commissionValue} ${styles.warning}`}>
                  {formatCurrency(financialSummary?.commissionPending || 0)}
                </div>
              </div>
            </div>
            <p className={styles.commissionNote}>
              💡 Commission rate is calculated as a percentage of each payment amount
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

