'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { auditService } from '@/lib/api/audit';
import { casesService } from '@/lib/api/cases';
import { Shield, AlertTriangle, CheckCircle, XCircle, Download } from 'lucide-react';
import { format } from 'date-fns';
import { exportToCSV, exportToJSON } from '@/utils/export';

export default function CompliancePage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { data: auditData } = useQuery({
    queryKey: ['compliance-audit', startDate, endDate],
    queryFn: () =>
      auditService.getStats({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      }),
  });

  const { data: casesData } = useQuery({
    queryKey: ['compliance-cases'],
    queryFn: () => casesService.getAll({ page: 1, pageSize: 100 }),
  });

  // Calculate compliance metrics
  const complianceMetrics = {
    totalAuditLogs: auditData?.totalLogs || 0,
    complianceActions: auditData?.byAction?.filter((a: any) =>
      ['CREATE', 'UPDATE', 'DELETE'].includes(a.action)
    ).length || 0,
    casesWithIssues: casesData?.cases?.filter((c: any) =>
      ['PENDING', 'ESCALATED'].includes(c.status)
    ).length || 0,
    totalCases: casesData?.total || 0,
  };

  const complianceScore =
    complianceMetrics.totalCases > 0
      ? Math.round(
          ((complianceMetrics.totalCases - complianceMetrics.casesWithIssues) /
            complianceMetrics.totalCases) *
            100
        )
      : 100;

  const handleExport = (format: 'csv' | 'json') => {
    const exportData = {
      complianceScore,
      metrics: complianceMetrics,
      auditActivity: auditData?.byAction || [],
      timestamp: new Date().toISOString(),
    };

    if (format === 'csv') {
      exportToCSV(
        [
          { Metric: 'Compliance Score', Value: `${complianceScore}%` },
          { Metric: 'Total Audit Logs', Value: complianceMetrics.totalAuditLogs },
          { Metric: 'Compliance Actions', Value: complianceMetrics.complianceActions },
          { Metric: 'Cases with Issues', Value: complianceMetrics.casesWithIssues },
          { Metric: 'Total Cases', Value: complianceMetrics.totalCases },
        ],
        'compliance-report',
        [
          { key: 'Metric', header: 'Metric' },
          { key: 'Value', header: 'Value' },
        ]
      );
    } else {
      exportToJSON([exportData], 'compliance-report');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Compliance</h1>
          <p className="mt-1 text-sm text-gray-600">Monitor compliance and regulatory requirements</p>
        </div>
        <div className="relative">
          <button
            onClick={() => {
              const menu = document.getElementById('export-menu-compliance');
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
            id="export-menu-compliance"
            className="hidden absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50"
          >
            <div className="py-1">
              <button
                onClick={() => {
                  handleExport('csv');
                  const menu = document.getElementById('export-menu-compliance');
                  if (menu) menu.classList.add('hidden');
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Export as CSV
              </button>
              <button
                onClick={() => {
                  handleExport('json');
                  const menu = document.getElementById('export-menu-compliance');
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

      {/* Date Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center gap-4">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Start Date"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="End Date"
          />
        </div>
      </div>

      {/* Compliance Score */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Compliance Score</h2>
          <div className={`flex items-center gap-2 ${complianceScore >= 90 ? 'text-green-600' : complianceScore >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>
            {complianceScore >= 90 ? (
              <CheckCircle className="h-5 w-5" />
            ) : complianceScore >= 70 ? (
              <AlertTriangle className="h-5 w-5" />
            ) : (
              <XCircle className="h-5 w-5" />
            )}
            <span className="text-2xl font-bold">{complianceScore}%</span>
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4">
          <div
            className={`h-4 rounded-full ${
              complianceScore >= 90
                ? 'bg-green-500'
                : complianceScore >= 70
                ? 'bg-yellow-500'
                : 'bg-red-500'
            }`}
            style={{ width: `${complianceScore}%` }}
          ></div>
        </div>
      </div>

      {/* Compliance Metrics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Audit Logs</dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    {complianceMetrics.totalAuditLogs}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Compliance Actions</dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    {complianceMetrics.complianceActions}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-yellow-500 rounded-md p-3">
                <AlertTriangle className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Cases with Issues</dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    {complianceMetrics.casesWithIssues}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Cases</dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    {complianceMetrics.totalCases}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Activity */}
      {auditData?.byAction && auditData.byAction.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Audit Activity</h2>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {auditData.byAction.slice(0, 10).map((item: any) => (
                <div key={item.action} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{item.action}</span>
                  <span className="text-sm font-medium text-gray-900">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
