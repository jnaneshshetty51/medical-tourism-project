'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { patientsService, Patient } from '@/lib/api/patients';
import { DataTable } from '@/components/common/DataTable';
import { Users, Eye } from 'lucide-react';
import { format } from 'date-fns';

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
          <p className="mt-1 text-sm text-gray-600">Manage patient records and cases</p>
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
