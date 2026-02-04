'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { quotesService, Quote } from '@/lib/api/quotes';
import { FileText, DollarSign } from 'lucide-react';

export default function QuotesPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['hospital-quotes', page, statusFilter],
    queryFn: () =>
      quotesService.getAll({
        page,
        limit: 20,
        status: statusFilter || undefined,
      }),
  });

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
        <p className="text-red-800">Error loading quotes. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quotes</h1>
          <p className="mt-1 text-sm text-gray-600">Manage treatment quotes for patients</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="SENT">Sent</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="REJECTED">Rejected</option>
          <option value="NEGOTIATING">Negotiating</option>
        </select>
      </div>

      {/* Quotes List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {data?.quotes && data.quotes.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {data.quotes.map((quote) => (
              <div key={quote.id} className="p-6 hover:bg-gray-50 transition">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <FileText className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {quote.case.patient.name}
                      </h3>
                      <p className="text-sm text-gray-600">{quote.case.patient.email}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {quote.case.treatmentType || 'Treatment'}
                      </p>
                      {quote.costMin && quote.costMax && (
                        <div className="flex items-center gap-1 mt-2">
                          <DollarSign className="h-4 w-4 text-gray-400" />
                          <span className="text-sm font-medium text-gray-900">
                            {quote.currency || 'USD'} {quote.costMin.toLocaleString()} -{' '}
                            {quote.costMax.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                        quote.status === 'ACCEPTED'
                          ? 'bg-green-100 text-green-800'
                          : quote.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-800'
                          : quote.status === 'REJECTED'
                          ? 'bg-red-100 text-red-800'
                          : quote.status === 'NEGOTIATING'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {quote.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No quotes found</p>
          </div>
        )}

        {/* Pagination */}
        {data && data.total > data.limit && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing {(page - 1) * data.limit + 1} to {Math.min(page * data.limit, data.total)} of{' '}
              {data.total} quotes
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
                disabled={page * data.limit >= data.total}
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
