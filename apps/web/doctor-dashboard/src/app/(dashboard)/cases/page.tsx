'use client';

import { useQuery } from '@tanstack/react-query';
import { casesService } from '@/lib/api/cases';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { FolderOpen, Eye, Clock, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { useState } from 'react';

export default function CasesPage() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['doctor-cases', statusFilter, page],
    queryFn: () => casesService.getAll({ status: statusFilter || undefined, page, pageSize: 20 }),
    retry: 2,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <TableSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <ErrorDisplay
            error={error instanceof Error ? error : new Error(String(error))}
            onRetry={() => refetch()}
            title="Failed to load cases"
          />
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
      case 'IN_PROGRESS':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
      case 'REVIEW':
        return 'bg-yellow-100 text-yellow-800';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">My Cases</h1>
          <p className="mt-1 text-sm text-gray-600">View and manage your assigned medical cases</p>
        </div>

        <div className="mb-4 flex items-center gap-4">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {data?.cases && data.cases.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {data.cases.map((case_) => (
                <Link
                  key={case_.id}
                  href={`/cases/${case_.id}`}
                  className="block p-6 hover:bg-gray-50 transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <FolderOpen className="h-5 w-5 text-gray-400" />
                        <h3 className="text-lg font-semibold text-gray-900">
                          {case_.treatmentType || 'Medical Case'}
                        </h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(case_.status)}`}>
                          {case_.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4 text-sm">
                        <div>
                          <p className="text-gray-500">Patient</p>
                          <p className="font-medium text-gray-900">{case_.patient.name}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Email</p>
                          <p className="font-medium text-gray-900">{case_.patient.email}</p>
                        </div>
                        {case_.patient.country && (
                          <div>
                            <p className="text-gray-500">Country</p>
                            <p className="font-medium text-gray-900">{case_.patient.country}</p>
                          </div>
                        )}
                        <div>
                          <p className="text-gray-500">Assigned</p>
                          <p className="font-medium text-gray-900">
                            {format(new Date(case_.assignedAt), 'MMM dd, yyyy')}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500">Stage</p>
                          <p className="font-medium text-gray-900">{case_.stage}</p>
                        </div>
                      </div>
                    </div>
                    <Eye className="h-5 w-5 text-gray-400 ml-4" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <FolderOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No cases found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
