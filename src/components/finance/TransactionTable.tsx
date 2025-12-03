'use client';

import { useState } from 'react';
import * as XLSX from 'xlsx';
import { Download, AlertCircle } from 'lucide-react';
import styles from './TransactionTable.module.css';

interface Transaction {
    id: string;
    caseId: string;
    amount: number;
    currency: string;
    status: string;
    createdAt: string;
    label?: string | null;
}

interface TransactionTableProps {
    transactions: Transaction[];
}

export function TransactionTable({ transactions }: TransactionTableProps) {
    const exportToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(transactions);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Transactions');
        XLSX.writeFile(wb, 'transactions.xlsx');
    };

    const formatCurrency = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency || 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);
    };

    return (
        <div className={styles.container}>
            {transactions.length > 0 && (
                <div className={styles.tableActions}>
                    <button
                        onClick={exportToExcel}
                        className={styles.exportBtn}
                    >
                        <Download className={styles.btnIcon} />
                        Export to Excel
                    </button>
                </div>
            )}
            <div className={styles.tableWrapper}>
                {transactions.length === 0 ? (
                    <div className={styles.emptyState}>
                        <AlertCircle className={styles.emptyIcon} />
                        <h3>No transactions found</h3>
                        <p>There are no transactions to display.</p>
                    </div>
                ) : (
                    <table className={styles.table}>
                        <thead className={styles.tableHead}>
                            <tr>
                                <th className={styles.tableHeaderCell}>ID</th>
                                <th className={styles.tableHeaderCell}>Description</th>
                                <th className={styles.tableHeaderCell}>Amount</th>
                                <th className={styles.tableHeaderCell}>Status</th>
                                <th className={styles.tableHeaderCell}>Date</th>
                            </tr>
                        </thead>
                        <tbody className={styles.tableBody}>
                            {transactions.map((t) => (
                                <tr key={t.id} className={styles.tableRow}>
                                    <td className={styles.tableCell}>
                                        <span className={styles.transactionId}>{t.id.slice(-8).toUpperCase()}</span>
                                    </td>
                                    <td className={styles.tableCell}>
                                        <span className={styles.cellValue}>{t.label || 'Payment'}</span>
                                    </td>
                                    <td className={styles.tableCell}>
                                        <span className={styles.amountValue}>
                                            {formatCurrency(t.amount, t.currency)}
                                        </span>
                                    </td>
                                    <td className={styles.tableCell}>
                                        <span className={`${styles.statusBadge} ${
                                            t.status === 'SUCCESS' ? styles.statusSuccess :
                                            t.status === 'PENDING' ? styles.statusPending :
                                            styles.statusFailed
                                        }`}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td className={styles.tableCell}>
                                        <span className={styles.cellValue}>
                                            {new Date(t.createdAt).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric'
                                            })}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
