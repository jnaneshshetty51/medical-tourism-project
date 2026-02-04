'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { auditService, AuditLog } from '@/lib/api/audit';
import { DataTable } from '@/components/common/DataTable';
import { ClipboardList, Download } from 'lucide-react';
import { format } from 'date-fns';
import { exportToCSV, exportToJSON } from '@/utils/export';

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('');
  const [resourceFilter, setResourceFilter] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['audit-logs', page, actionFilter, resourceFilter, startDate, endDate],
    queryFn: () =>
      auditService.getAll({
        page,
        limit: 50,
        action: actionFilter || undefined,
        resource: resourceFilter || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      }),
  });

  const columns = [
    {
      key: 'id',
      header: 'Log ID',
      render: (log: AuditLog) => (
        <span className="font-mono text-sm">#{log.id.slice(0, 8)}</span>
      ),
    },
    {
      key: 'user',
      header: 'User',
      render: (log: AuditLog) => log.user?.name || 'System',
    },
    {
      key: 'action',
      header: 'Action',
      render: (log: AuditLog) => (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
          {log.action}
        </span>
      ),
    },
    {
      key: 'resource',
      header: 'Resource',
      render: (log: AuditLog) => log.resource || 'N/A',
    },
    {
      key: 'resourceId',
      header: 'Resource ID',
      render: (log: AuditLog) =>
        log.resourceId ? (
          <span className="font-mono text-xs">#{log.resourceId.slice(0, 8)}</span>
        ) : (
          'N/A'
        ),
    },
    {
      key: 'createdAt',
      header: 'Timestamp',
      render: (log: AuditLog) => format(new Date(log.createdAt), 'MMM dd, yyyy HH:mm:ss'),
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
        <p className="text-red-800">Error loading audit logs. Please try again.</p>
      </div>
    );
  }

  const handleExport = (format: 'csv' | 'json') => {
    if (!data?.logs || data.logs.length === 0) {
      alert('No data to export');
      return;
    }

    if (format === 'csv') {
      exportToCSV(
        data.logs.map((log: AuditLog) => ({
          id: log.id,
          user: log.user?.name || 'System',
          action: log.action,
          resource: log.resource || 'N/A',
          resourceId: log.resourceId || 'N/A',
          createdAt: format(new Date(log.createdAt), 'yyyy-MM-dd HH:mm:ss'),
        })),
        'audit-logs'
      );
    } else {
      exportToJSON(data.logs, 'audit-logs');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Audit Logs</h1>
          <p className="mt-1 text-sm text-gray-600">View system activity and changes</p>
        </div>
        <div className="relative">
          <button
            onClick={() => {
              const menu = document.getElementById('export-menu-audit');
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
            id="export-menu-audit"
            className="hidden absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50"
          >
            <div className="py-1">
              <button
                onClick={() => {
                  handleExport('csv');
                  const menu = document.getElementById('export-menu-audit');
                  if (menu) menu.classList.add('hidden');
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Export as CSV
              </button>
              <button
                onClick={() => {
                  handleExport('json');
                  const menu = document.getElementById('export-menu-audit');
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

      <DataTable
        data={data?.logs || []}
        columns={columns}
        searchable
        searchPlaceholder="Search audit logs..."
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
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Actions</option>
              <option value="CREATE">Create</option>
              <option value="UPDATE">Update</option>
              <option value="DELETE">Delete</option>
              <option value="LOGIN">Login</option>
              <option value="LOGOUT">Logout</option>
            </select>
            <select
              value={resourceFilter}
              onChange={(e) => setResourceFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Resources</option>
              <option value="Case">Case</option>
              <option value="Patient">Patient</option>
              <option value="Hospital">Hospital</option>
              <option value="Doctor">Doctor</option>
              <option value="Payment">Payment</option>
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
