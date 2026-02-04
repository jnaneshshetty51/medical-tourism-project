'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { patientsService, Patient } from '@/lib/api/patients';
import { DataTable } from '@/components/common/DataTable';
import { Users, Eye, Download, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { exportToCSV, exportToJSON } from '@/utils/export';

export default function PatientsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState<string>('');
  const [consentStatusFilter, setConsentStatusFilter] = useState<string>('');
  const [hasActiveCasesFilter, setHasActiveCasesFilter] = useState<string>('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['patients', page, search, countryFilter, consentStatusFilter, hasActiveCasesFilter],
    queryFn: () =>
      patientsService.getAll({
        page,
        pageSize: 20,
        search: search || undefined,
        country: countryFilter || undefined,
        consentStatus: consentStatusFilter || undefined,
        hasActiveCases: hasActiveCasesFilter === 'true' ? true : hasActiveCasesFilter === 'false' ? false : undefined,
      }),
  });

  const columns = [
    {
      key: 'id',
      header: 'Patient ID',
      render: (patient: Patient) => (
        <span className="font-mono text-sm">#{patient.id.slice(0, 8)}</span>
      ),
    },
    {
      key: 'name',
      header: 'Name',
      render: (patient: Patient) => patient.name || 'N/A',
    },
    {
      key: 'email',
      header: 'Email',
    },
    {
      key: 'country',
      header: 'Country',
      render: (patient: Patient) => patient.country || 'N/A',
    },
    {
      key: 'consentStatus',
      header: 'Consent',
      render: (patient: Patient) => (
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${
            patient.consentStatus === 'GRANTED'
              ? 'bg-green-100 text-green-800'
              : 'bg-yellow-100 text-yellow-800'
          }`}
        >
          {patient.consentStatus || 'PENDING'}
        </span>
      ),
    },
    {
      key: 'activeCasesCount',
      header: 'Active Cases',
      render: (patient: Patient) => patient.activeCasesCount || 0,
    },
    {
      key: 'createdAt',
      header: 'Joined',
      render: (patient: Patient) => format(new Date(patient.createdAt), 'MMM dd, yyyy'),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (patient: Patient) => (
        <button
          onClick={() => router.push(`/patients/${patient.id}`)}
          className="text-primary hover:text-primary-dark"
        >
          <Eye className="h-4 w-4" />
        </button>
      ),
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
        <p className="text-red-800">Error loading patients. Please try again.</p>
      </div>
    );
  }

  const handleExport = (format: 'csv' | 'json') => {
    if (!data?.patients || data.patients.length === 0) {
      alert('No data to export');
      return;
    }

    const exportColumns = [
      { key: 'id', header: 'Patient ID' },
      { key: 'name', header: 'Name' },
      { key: 'email', header: 'Email' },
      { key: 'country', header: 'Country' },
      { key: 'consentStatus', header: 'Consent Status' },
      { key: 'activeCasesCount', header: 'Active Cases' },
      { key: 'createdAt', header: 'Joined' },
    ];

    if (format === 'csv') {
      exportToCSV(
        data.patients.map((p) => ({
          id: p.id,
          name: p.name || 'N/A',
          email: p.email,
          country: p.country || 'N/A',
          consentStatus: p.consentStatus || 'PENDING',
          activeCasesCount: p.activeCasesCount || 0,
          createdAt: format(new Date(p.createdAt), 'yyyy-MM-dd'),
        })),
        'patients',
        exportColumns
      );
    } else {
      exportToJSON(data.patients, 'patients');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
          <p className="mt-1 text-sm text-gray-600">Manage patient records and cases</p>
        </div>
        <div className="relative">
          <button
            onClick={() => {
              const menu = document.getElementById('export-menu-patients');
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
            id="export-menu-patients"
            className="hidden absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50"
          >
            <div className="py-1">
              <button
                onClick={() => {
                  handleExport('csv');
                  const menu = document.getElementById('export-menu-patients');
                  if (menu) menu.classList.add('hidden');
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Export as CSV
              </button>
              <button
                onClick={() => {
                  handleExport('json');
                  const menu = document.getElementById('export-menu-patients');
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
        data={data?.patients || []}
        columns={columns}
        searchable
        searchPlaceholder="Search patients by name, email, or ID..."
        onSearch={setSearch}
        pagination={
          data
            ? {
                page: data.page,
                pageSize: data.pageSize,
                total: data.total,
                onPageChange: setPage,
              }
            : undefined
        }
        filters={
          <div className="flex items-center gap-2">
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Countries</option>
              <option value="USA">USA</option>
              <option value="UK">UK</option>
              <option value="Canada">Canada</option>
              <option value="India">India</option>
            </select>
            <select
              value={consentStatusFilter}
              onChange={(e) => setConsentStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Consent Status</option>
              <option value="GRANTED">Granted</option>
              <option value="PENDING">Pending</option>
              <option value="REVOKED">Revoked</option>
            </select>
            <select
              value={hasActiveCasesFilter}
              onChange={(e) => setHasActiveCasesFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Patients</option>
              <option value="true">With Active Cases</option>
              <option value="false">Without Active Cases</option>
            </select>
          </div>
        }
      />
    </div>
  );
}
