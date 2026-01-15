'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Download,
  Filter,
  Plus,
  Receipt,
  Search
} from 'lucide-react';
import styles from './finance.module.css';

type Tab = 'QUOTES' | 'INVOICES' | 'SETTLEMENTS';

interface Quote {
  id: string;
  ref: string;
  patient: string;
  treatment: string;
  amount: number;
  status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'EXPIRED';
  date: string;
}

interface Invoice {
  id: string;
  ref: string;
  patient: string;
  amount: number;
  status: 'SENT' | 'PAID' | 'OVERDUE';
  dueDate: string;
}

interface Settlement {
  id: string;
  ref: string;
  period: string;
  totalAmount: number;
  platformFee: number;
  netPayout: number;
  status: 'PROCESSING' | 'PAID';
  date: string;
}

const MOCK_QUOTES: Quote[] = [
  { id: '1', ref: 'QT-2024-001', patient: 'John Doe', treatment: 'Knee Replacement', amount: 15000, status: 'ACCEPTED', date: '2024-03-10' },
  { id: '2', ref: 'QT-2024-002', patient: 'Sarah Smith', treatment: 'Rhinoplasty', amount: 8500, status: 'SENT', date: '2024-03-12' },
  { id: '3', ref: 'QT-2024-003', patient: 'Mike Brown', treatment: 'Dental Implants', amount: 4200, status: 'DRAFT', date: '2024-03-14' },
];

const MOCK_INVOICES: Invoice[] = [
  { id: '1', ref: 'INV-2024-88', patient: 'Alice Wong', amount: 12500, status: 'PAID', dueDate: '2024-03-01' },
  { id: '2', ref: 'INV-2024-89', patient: 'Bob Jones', amount: 3500, status: 'SENT', dueDate: '2024-03-20' },
  { id: '3', ref: 'INV-2024-90', patient: 'Carol Danvers', amount: 45000, status: 'OVERDUE', dueDate: '2024-03-05' },
];

const MOCK_SETTLEMENTS: Settlement[] = [
  { id: '1', ref: 'SET-FEB-24', period: 'Feb 1 - Feb 15, 2024', totalAmount: 158000, platformFee: 15800, netPayout: 142200, status: 'PAID', date: '2024-02-20' },
  { id: '2', ref: 'SET-MAR-24', period: 'Feb 16 - Feb 29, 2024', totalAmount: 142000, platformFee: 14200, netPayout: 127800, status: 'PROCESSING', date: '2024-03-05' },
];

export default function FinancePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('QUOTES');
  const [searchTerm, setSearchTerm] = useState('');

  const renderQuotes = () => (
    <table className={styles.table}>
      <thead>
        <tr>
          <th className={styles.th}>Quote Ref</th>
          <th className={styles.th}>Patient</th>
          <th className={styles.th}>Treatment</th>
          <th className={styles.th}>Amount</th>
          <th className={styles.th}>Date</th>
          <th className={styles.th}>Status</th>
          <th className={styles.th}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {MOCK_QUOTES.map(q => (
          <tr key={q.id} className={styles.tr} onClick={() => router.push(`/hospital/finance/quotes/${q.id}`)}>
            <td className={styles.td}>{q.ref}</td>
            <td className={styles.td}><span className="font-medium">{q.patient}</span></td>
            <td className={styles.td}>{q.treatment}</td>
            <td className={`${styles.td} ${styles.amount}`}>${q.amount.toLocaleString()}</td>
            <td className={styles.td}>{q.date}</td>
            <td className={styles.td}>
              <span className={`${styles.statusBadge} ${styles['status' + q.status]}`}>{q.status}</span>
            </td>
            <td className={styles.td}>
              <button className="text-indigo-600 hover:underline">Edit</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderInvoices = () => (
    <table className={styles.table}>
      <thead>
        <tr>
          <th className={styles.th}>Invoice #</th>
          <th className={styles.th}>Patient</th>
          <th className={styles.th}>Amount</th>
          <th className={styles.th}>Due Date</th>
          <th className={styles.th}>Status</th>
          <th className={styles.th}></th>
        </tr>
      </thead>
      <tbody>
        {MOCK_INVOICES.map(i => (
          <tr key={i.id} className={styles.tr}>
            <td className={styles.td}>{i.ref}</td>
            <td className={styles.td}><span className="font-medium">{i.patient}</span></td>
            <td className={`${styles.td} ${styles.amount}`}>${i.amount.toLocaleString()}</td>
            <td className={styles.td}>{i.dueDate}</td>
            <td className={styles.td}>
              <span className={`${styles.statusBadge} ${styles['status' + i.status]}`}>{i.status}</span>
            </td>
            <td className={styles.td}>
              <button className="text-gray-500 hover:text-indigo-600 p-2">
                <Download size={18} />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderSettlements = () => (
    <table className={styles.table}>
      <thead>
        <tr>
          <th className={styles.th}>Settlement ID</th>
          <th className={styles.th}>Period</th>
          <th className={styles.th}>Total Collected</th>
          <th className={styles.th}>Platform Fee (10%)</th>
          <th className={styles.th}>Net Payout</th>
          <th className={styles.th}>Status</th>
          <th className={styles.th}>Payout Date</th>
        </tr>
      </thead>
      <tbody>
        {MOCK_SETTLEMENTS.map(s => (
          <tr key={s.id} className={styles.tr}>
            <td className={styles.td}>{s.ref}</td>
            <td className={styles.td}>{s.period}</td>
            <td className={styles.td}>${s.totalAmount.toLocaleString()}</td>
            <td className={`${styles.td} text-red-600`}>-${s.platformFee.toLocaleString()}</td>
            <td className={`${styles.td} ${styles.amount} text-green-600`}>${s.netPayout.toLocaleString()}</td>
            <td className={styles.td}>
              <span className={`${styles.statusBadge} ${s.status === 'PAID' ? styles.statusPAID : styles.statusSENT}`}>{s.status}</span>
            </td>
            <td className={styles.td}>{s.date}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Finance Center</h1>
          <p className="text-slate-500">Manage quotes, invoices, and track settlements.</p>
        </div>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm">
          <Plus size={20} />
          New Quote
        </button>
      </div>

      <div className={styles.metricsGrid}>
        <div className={styles.metricCard}>
          <p className={styles.metricTitle}>Total Revenue (YTD)</p>
          <p className={styles.metricValue}>$482,000</p>
          <span className={`${styles.metricTrend} ${styles.trendUp}`}>+12.5% vs last year</span>
        </div>
        <div className={styles.metricCard}>
          <p className={styles.metricTitle}>Pending Invoices</p>
          <p className={styles.metricValue}>$32,500</p>
          <span className={`${styles.metricTrend} ${styles.trendDown}`}>3 Overdue</span>
        </div>
        <div className={styles.metricCard}>
          <p className={styles.metricTitle}>Next Payout</p>
          <p className={styles.metricValue}>$18,400</p>
          <span className={styles.metricTitle}>Est. Mar 15</span>
        </div>
        <div className={styles.metricCard}>
          <p className={styles.metricTitle}>Conversion Rate</p>
          <p className={styles.metricValue}>68%</p>
          <span className={`${styles.metricTrend} ${styles.trendUp}`}>+2% this month</span>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <div className={styles.tabsContainer}>
          <button
            className={`${styles.tab} ${activeTab === 'QUOTES' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('QUOTES')}
          >
            Quotes
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'INVOICES' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('INVOICES')}
          >
            Invoices
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'SETTLEMENTS' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('SETTLEMENTS')}
          >
            Settlements
          </button>
        </div>

        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600">
            <Filter size={20} />
          </button>
          <button className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600">
            <Download size={20} />
          </button>
        </div>
      </div>

      <div className={styles.tableContainer}>
        {activeTab === 'QUOTES' && renderQuotes()}
        {activeTab === 'INVOICES' && renderInvoices()}
        {activeTab === 'SETTLEMENTS' && renderSettlements()}
      </div>
    </div>
  );
}
