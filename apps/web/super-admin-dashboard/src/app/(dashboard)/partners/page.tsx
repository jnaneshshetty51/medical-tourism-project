'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { hospitalsService } from '@/lib/api/hospitals';
import { Briefcase, Building2, MapPin, Star, Eye, Download } from 'lucide-react';
import { format } from 'date-fns';
import { exportToCSV, exportToJSON } from '@/utils/export';

export default function PartnersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  // Use hospitals data as partners (hospitals are partners in medical tourism)
  const { data, isLoading, error } = useQuery({
    queryKey: ['partners', page, search, statusFilter],
    queryFn: () =>
      hospitalsService.getAll({
        page,
        pageSize: 20,
        search: search || undefined,
        status: statusFilter || undefined,
      }),
  });

  const handleExport = (format: 'csv' | 'json') => {
    if (!data?.hospitals || data.hospitals.length === 0) {
      alert('No data to export');
      return;
    }

    if (format === 'csv') {
      exportToCSV(
        data.hospitals.map((h) => ({
          id: h.id,
          name: h.name,
          email: h.email,
          country: h.country || 'N/A',
          city: h.city || 'N/A',
          status: h.status || 'N/A',
          rating: h.rating || 0,
          casesCount: h.casesCount || 0,
          createdAt: format(new Date(h.createdAt), 'yyyy-MM-dd'),
        })),
        'partners',
        [
          { key: 'name', header: 'Name' },
          { key: 'email', header: 'Email' },
          { key: 'country', header: 'Country' },
          { key: 'city', header: 'City' },
          { key: 'status', header: 'Status' },
          { key: 'rating', header: 'Rating' },
          { key: 'casesCount', header: 'Cases' },
        ]
      );
    } else {
      exportToJSON(data.hospitals, 'partners');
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
        <p className="text-red-800">Error loading partners. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Partners</h1>
          <p className="mt-1 text-sm text-gray-600">Manage partner hospitals and organizations</p>
        </div>
        <div className="relative">
          <button
            onClick={() => {
              const menu = document.getElementById('export-menu-partners');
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
            id="export-menu-partners"
            className="hidden absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50"
          >
            <div className="py-1">
              <button
                onClick={() => {
                  handleExport('csv');
                  const menu = document.getElementById('export-menu-partners');
                  if (menu) menu.classList.add('hidden');
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Export as CSV
              </button>
              <button
                onClick={() => {
                  handleExport('json');
                  const menu = document.getElementById('export-menu-partners');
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

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center gap-4">
          <input
            type="text"
            placeholder="Search partners..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* Partners List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {data?.hospitals && data.hospitals.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {data.hospitals.map((partner) => (
              <div key={partner.id} className="p-6 hover:bg-gray-50 transition">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <Building2 className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{partner.name}</h3>
                      <p className="text-sm text-gray-600">{partner.email}</p>
                      <div className="flex items-center gap-4 mt-2">
                        {partner.country && (
                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <MapPin className="h-4 w-4" />
                            {partner.city && `${partner.city}, `}
                            {partner.country}
                          </div>
                        )}
                        {partner.rating && (
                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            {partner.rating.toFixed(1)}
                          </div>
                        )}
                        {partner.casesCount !== undefined && (
                          <div className="text-sm text-gray-500">
                            {partner.casesCount} {partner.casesCount === 1 ? 'case' : 'cases'}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        partner.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {partner.status || 'N/A'}
                    </span>
                    <button className="text-primary hover:text-primary-dark">
                      <Eye className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No partners found</p>
          </div>
        )}

        {/* Pagination */}
        {data && data.total > data.pageSize && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing {(page - 1) * data.pageSize + 1} to {Math.min(page * data.pageSize, data.total)} of{' '}
              {data.total} partners
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page * data.pageSize >= data.total}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
