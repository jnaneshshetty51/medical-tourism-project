'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { hospitalsService, Hospital } from '@/lib/api/hospitals';
import { DataTable } from '@/components/common/DataTable';
import { Building2, Eye, Star, Download } from 'lucide-react';
import { format } from 'date-fns';
import { exportToCSV, exportToJSON } from '@/utils/export';

export default function HospitalsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['hospitals', page, search, statusFilter],
    queryFn: () =>
      hospitalsService.getAll({
        page,
        pageSize: 20,
        search: search || undefined,
        status: statusFilter || undefined,
      }),
  });

  const columns = [
    {
      key: 'name',
      header: 'Hospital Name',
    },
    {
      key: 'email',
      header: 'Email',
    },
    {
      key: 'country',
      header: 'Country',
      render: (hospital: Hospital) => hospital.country || 'N/A',
    },
    {
      key: 'city',
      header: 'City',
      render: (hospital: Hospital) => hospital.city || 'N/A',
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (hospital: Hospital) => (
        <div className="flex items-center gap-1">
          <Star className="h-4 w-4 text-yellow-400 fill-current" />
          <span className="text-sm font-medium">{hospital.rating?.toFixed(1) || 'N/A'}</span>
        </div>
      ),
    },
    {
      key: 'casesCount',
      header: 'Cases',
      render: (hospital: Hospital) => hospital.casesCount || 0,
    },
    {
      key: 'status',
      header: 'Status',
      render: (hospital: Hospital) => (
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${
            hospital.status === 'ACTIVE'
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {hospital.status || 'INACTIVE'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (hospital: Hospital) => (
        <button
          onClick={() => router.push(`/hospitals/${hospital.id}`)}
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
        <p className="text-red-800">Error loading hospitals. Please try again.</p>
      </div>
    );
  }

  const handleExport = (format: 'csv' | 'json') => {
    if (!data?.hospitals || data.hospitals.length === 0) {
      alert('No data to export');
      return;
    }

    const exportColumns = [
      { key: 'name', header: 'Hospital Name' },
      { key: 'email', header: 'Email' },
      { key: 'country', header: 'Country' },
      { key: 'city', header: 'City' },
      { key: 'status', header: 'Status' },
      { key: 'rating', header: 'Rating' },
      { key: 'casesCount', header: 'Cases' },
    ];

    if (format === 'csv') {
      exportToCSV(
        data.hospitals.map((h) => ({
          name: h.name,
          email: h.email,
          country: h.country || 'N/A',
          city: h.city || 'N/A',
          status: h.status,
          rating: h.rating?.toFixed(1) || 'N/A',
          casesCount: h.casesCount || 0,
        })),
        'hospitals',
        exportColumns
      );
    } else {
      exportToJSON(data.hospitals, 'hospitals');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Hospitals</h1>
          <p className="mt-1 text-sm text-gray-600">Manage hospital partners and performance</p>
        </div>
        <div className="relative">
          <button
            onClick={() => {
              const menu = document.getElementById('export-menu-hospitals');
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
            id="export-menu-hospitals"
            className="hidden absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50"
          >
            <div className="py-1">
              <button
                onClick={() => {
                  handleExport('csv');
                  const menu = document.getElementById('export-menu-hospitals');
                  if (menu) menu.classList.add('hidden');
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Export as CSV
              </button>
              <button
                onClick={() => {
                  handleExport('json');
                  const menu = document.getElementById('export-menu-hospitals');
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
        data={data?.hospitals || []}
        columns={columns}
        searchable
        searchPlaceholder="Search hospitals by name, email, or location..."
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
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="PENDING">Pending</option>
          </select>
        }
      />
    </div>
  );
}
