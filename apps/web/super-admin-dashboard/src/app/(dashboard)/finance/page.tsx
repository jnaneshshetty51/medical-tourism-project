'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { financeService } from '@/lib/api/finance';
import { DataTable } from '@/components/common/DataTable';
import { DollarSign, Download, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { exportToCSV, exportToJSON } from '@/utils/export';

export default function FinancePage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['finance-payments', page, statusFilter, startDate, endDate],
    queryFn: () =>
      financeService.getPayments({
        page,
        limit: 50,
        status: statusFilter || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      }),
  });

  const columns = [
    {
      key: 'id',
      header: 'Payment ID',
      render: (payment: any) => (
        <span className="font-mono text-sm">#{payment.id.slice(0, 8)}</span>
      ),
    },
    {
      key: 'caseId',
      header: 'Case ID',
      render: (payment: any) => (
        <span className="font-mono text-sm">#{payment.caseId?.slice(0, 8) || 'N/A'}</span>
      ),
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (payment: any) => payment.case?.patient?.name || 'N/A',
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (payment: any) => (
        <span className="font-semibold">
          {payment.currency} {payment.amount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (payment: any) => (
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${
            payment.status === 'PAID'
              ? 'bg-green-100 text-green-800'
              : payment.status === 'PENDING'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {payment.status}
        </span>
      ),
    },
    {
      key: 'paymentMethod',
      header: 'Method',
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (payment: any) => format(new Date(payment.createdAt), 'MMM dd, yyyy'),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4">
        <p className="text-red-800">Error loading financial data. Please try again.</p>
      </div>
    );
  }

  const handleExport = (format: 'csv' | 'json') => {
    if (!data?.payments || data.payments.length === 0) {
      alert('No data to export');
      return;
    }

    if (format === 'csv') {
      exportToCSV(
        data.payments.map((p: any) => ({
          id: p.id,
          caseId: p.caseId,
          patient: p.case?.patient?.name || 'N/A',
          amount: p.amount,
          currency: p.currency,
          status: p.status,
          paymentMethod: p.paymentMethod,
          createdAt: format(new Date(p.createdAt), 'yyyy-MM-dd'),
        })),
        'payments'
      );
    } else {
      exportToJSON(data.payments, 'payments');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Finance</h1>
          <p className="mt-1 text-sm text-gray-600">View and manage financial transactions</p>
        </div>
        <div className="relative">
          <button
            onClick={() => {
              const menu = document.getElementById('export-menu-finance');
              if (menu) {
                menu.classList.toggle('hidden');
              }
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          <div
            id="export-menu-finance"
            className="hidden absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50"
          >
            <div className="py-1">
              <button
                onClick={() => {
                  handleExport('csv');
                  const menu = document.getElementById('export-menu-finance');
                  if (menu) menu.classList.add('hidden');
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Export as CSV
              </button>
              <button
                onClick={() => {
                  handleExport('json');
                  const menu = document.getElementById('export-menu-finance');
                  if (menu) menu.classList.add('hidden');
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Export as JSON
              </button>
            </div>
          </div>
        </div>
      </div>

      {data?.summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">Total Amount</p>
            <p className="text-2xl font-bold text-gray-900">
              ${data.summary.totalAmount.toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">Total Refunds</p>
            <p className="text-2xl font-bold text-red-600">
              ${data.summary.totalRefunds.toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">Net Amount</p>
            <p className="text-2xl font-bold text-green-600">
              ${data.summary.netAmount.toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">Total Transactions</p>
            <p className="text-2xl font-bold text-gray-900">{data.summary.count}</p>
          </div>
        </div>
      )}

      <DataTable
        data={data?.payments || []}
        columns={columns}
        searchable
        searchPlaceholder="Search payments..."
        onSearch={setSearch}
        pagination={
          data
            ? {
                page: data.page,
                pageSize: data.limit,
                total: data.total,
                onPageChange: setPage,
              }
            : undefined
        }
        filters={
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Status</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Start Date"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="End Date"
            />
          </div>
        }
      />
    </div>
  );
}
