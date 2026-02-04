'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { doctorsService, Doctor } from '@/lib/api/doctors';
import { DataTable } from '@/components/common/DataTable';
import { UserCog, Eye, Download } from 'lucide-react';
import { format } from 'date-fns';
import { exportToCSV, exportToJSON } from '@/utils/export';

export default function DoctorsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [specializationFilter, setSpecializationFilter] = useState<string>('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['doctors', page, search, statusFilter, specializationFilter],
    queryFn: () =>
      doctorsService.getAll({
        page,
        limit: 20,
        search: search || undefined,
        status: statusFilter || undefined,
        specialization: specializationFilter || undefined,
      }),
  });

  const columns = [
    {
      key: 'id',
      header: 'Doctor ID',
      render: (doctor: Doctor) => (
        <span className="font-mono text-sm">#{doctor.id.slice(0, 8)}</span>
      ),
    },
    {
      key: 'name',
      header: 'Name',
      render: (doctor: Doctor) => `${doctor.firstName} ${doctor.lastName}`,
    },
    {
      key: 'email',
      header: 'Email',
    },
    {
      key: 'specialization',
      header: 'Specialization',
    },
    {
      key: 'hospitalName',
      header: 'Hospital',
      render: (doctor: Doctor) => doctor.hospitalName || 'N/A',
    },
    {
      key: 'licenseStatus',
      header: 'License',
      render: (doctor: Doctor) => (
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${
            doctor.licenseStatus === 'VERIFIED'
              ? 'bg-green-100 text-green-800'
              : doctor.licenseStatus === 'PENDING'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {doctor.licenseStatus}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (doctor: Doctor) => (
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${
            doctor.status === 'ACTIVE'
              ? 'bg-green-100 text-green-800'
              : doctor.status === 'INACTIVE'
              ? 'bg-gray-100 text-gray-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {doctor.status}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Joined',
      render: (doctor: Doctor) => format(new Date(doctor.createdAt), 'MMM dd, yyyy'),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (doctor: Doctor) => (
        <button
          onClick={() => router.push(`/doctors/${doctor.id}`)}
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
        <p className="text-red-800">Error loading doctors. Please try again.</p>
      </div>
    );
  }

  const handleExport = (format: 'csv' | 'json') => {
    if (!data?.doctors || data.doctors.length === 0) {
      alert('No data to export');
      return;
    }

    if (format === 'csv') {
      exportToCSV(
        data.doctors.map((d) => ({
          id: d.id,
          name: `${d.firstName} ${d.lastName}`,
          email: d.email,
          specialization: d.specialization,
          hospital: d.hospitalName,
          licenseStatus: d.licenseStatus,
          status: d.status,
          createdAt: format(new Date(d.createdAt), 'yyyy-MM-dd'),
        })),
        'doctors'
      );
    } else {
      exportToJSON(data.doctors, 'doctors');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Doctors</h1>
          <p className="mt-1 text-sm text-gray-600">Manage doctor profiles and credentials</p>
        </div>
        <div className="relative">
          <button
            onClick={() => {
              const menu = document.getElementById('export-menu-doctors');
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
            id="export-menu-doctors"
            className="hidden absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50"
          >
            <div className="py-1">
              <button
                onClick={() => {
                  handleExport('csv');
                  const menu = document.getElementById('export-menu-doctors');
                  if (menu) menu.classList.add('hidden');
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Export as CSV
              </button>
              <button
                onClick={() => {
                  handleExport('json');
                  const menu = document.getElementById('export-menu-doctors');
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
        data={data?.doctors || []}
        columns={columns}
        searchable
        searchPlaceholder="Search doctors by name, email, or license number..."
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
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
            <select
              value={specializationFilter}
              onChange={(e) => setSpecializationFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Specializations</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="Neurology">Neurology</option>
              <option value="Oncology">Oncology</option>
              <option value="General Surgery">General Surgery</option>
            </select>
          </div>
        }
      />
    </div>
  );
}
