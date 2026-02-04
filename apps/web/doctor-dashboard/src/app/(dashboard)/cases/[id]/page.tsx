'use client';

import { useQuery } from '@tanstack/react-query';
import { use } from 'react';
import { useRouter } from 'next/navigation';
import { casesService } from '@/lib/api/cases';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { CardSkeleton } from '@/components/common/LoadingSkeleton';
import { ArrowLeft, FolderOpen, User, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

export default function CaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const caseId = resolvedParams.id;
  const router = useRouter();

  const { data: caseData, isLoading, error, refetch } = useQuery({
    queryKey: ['doctor-case', caseId],
    queryFn: () => casesService.getById(caseId),
    retry: 2,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <CardSkeleton />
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
            title="Failed to load case details"
          />
        </div>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <p className="text-gray-600">Case not found</p>
            <Link href="/cases" className="text-blue-600 hover:text-blue-700 mt-4 inline-block">
              ← Back to Cases
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Cases
          </button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {caseData.treatmentType || 'Medical Case'}
              </h1>
              <p className="mt-1 text-sm text-gray-600">Case ID: {caseData.id.slice(0, 8)}</p>
            </div>
            <span className={`px-3 py-1 text-sm font-medium rounded-full ${
              caseData.status === 'ACTIVE' || caseData.status === 'IN_PROGRESS'
                ? 'bg-green-100 text-green-800'
                : caseData.status === 'PENDING'
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-gray-100 text-gray-800'
            }`}>
              {caseData.status}
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Case Overview</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <p className="font-medium text-gray-900">{caseData.status}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Stage</p>
                  <p className="font-medium text-gray-900">{caseData.stage}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Assigned</p>
                  <p className="font-medium text-gray-900">
                    {format(new Date(caseData.assignedAt), 'MMM dd, yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Created</p>
                  <p className="font-medium text-gray-900">
                    {format(new Date(caseData.createdAt), 'MMM dd, yyyy')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Patient Information</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium text-gray-900">{caseData.patient.name}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium text-gray-900">{caseData.patient.email}</p>
                </div>
                {caseData.patient.country && (
                  <div>
                    <p className="text-sm text-gray-500">Country</p>
                    <p className="font-medium text-gray-900">{caseData.patient.country}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
