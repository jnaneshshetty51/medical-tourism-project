'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { reportsService } from '@/lib/api/reports';
import { BarChart3, Download, Calendar, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { exportToCSV, exportToJSON } from '@/utils/export';

export default function ReportsPage() {
  const [reportType, setReportType] = useState('summary');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['reports', reportType, startDate, endDate],
    queryFn: () =>
      reportsService.generateReport(reportType, {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      }),
  });

  const handleExport = (format: 'csv' | 'json') => {
    if (!data) {
      alert('No data to export');
      return;
    }

    if (format === 'csv') {
      const csvData = [
        { Metric: 'Total Cases', Value: data.summary.totalCases },
        { Metric: 'Total Patients', Value: data.summary.totalPatients },
        { Metric: 'Total Hospitals', Value: data.summary.totalHospitals },
        { Metric: 'Total Doctors', Value: data.summary.totalDoctors },
        { Metric: 'Total Revenue', Value: data.summary.totalRevenue },
        { Metric: 'Active Cases', Value: data.summary.activeCases },
      ];
      exportToCSV(csvData, 'report-summary', [
        { key: 'Metric', header: 'Metric' },
        { key: 'Value', header: 'Value' },
      ]);
    } else {
      exportToJSON(data ? [data] : [], 'report-summary');
    }
  };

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
        <p className="text-red-800">Error loading report. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
          <p className="mt-1 text-sm text-gray-600">Generate and view system reports</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => {
                const menu = document.getElementById('export-menu-reports');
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
              id="export-menu-reports"
              className="hidden absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50"
            >
              <div className="py-1">
                <button
                  onClick={() => {
                    handleExport('csv');
                    const menu = document.getElementById('export-menu-reports');
                    if (menu) menu.classList.add('hidden');
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Export as CSV
                </button>
                <button
                  onClick={() => {
                    handleExport('json');
                    const menu = document.getElementById('export-menu-reports');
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
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center gap-4">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="summary">Summary Report</option>
            <option value="cases">Cases Report</option>
            <option value="financial">Financial Report</option>
            <option value="audit">Audit Report</option>
          </select>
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

      {/* Summary Stats */}
      {data && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Cases</dt>
                    <dd className="text-lg font-semibold text-gray-900">{data.summary.totalCases}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Patients</dt>
                    <dd className="text-lg font-semibold text-gray-900">{data.summary.totalPatients}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Revenue</dt>
                    <dd className="text-lg font-semibold text-gray-900">
                      ${data.summary.totalRevenue.toLocaleString()}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cases by Stage */}
      {data && data.casesByStage.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Cases by Stage</h2>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {data.casesByStage.map((item) => (
                <div key={item.stage} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{item.stage}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{
                          width: `${(item.count / (data.summary.totalCases || 1)) * 100}%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-12 text-right">{item.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Patients by Country */}
      {data && data.patientsByCountry.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Patients by Country</h2>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {data.patientsByCountry.slice(0, 10).map((item) => (
                <div key={item.country} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{item.country}</span>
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
