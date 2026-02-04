'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { travelService } from '@/lib/api/travel';
import { casesService } from '@/lib/api/cases';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { Plane, MapPin, Calendar, Clock, CheckCircle, Plus, X, Send, CheckCircle2, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';

export default function TravelPage() {
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestData, setRequestData] = useState({ caseId: '', type: 'FLIGHT', details: '' });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-travel'],
    queryFn: () => travelService.getAll(),
    retry: 2,
  });

  // Fetch cases for dropdown
  const { data: casesData } = useQuery({
    queryKey: ['patient-cases'],
    queryFn: () => casesService.getAll(),
    enabled: showRequestModal,
  });

  const requestMutation = useMutation({
    mutationFn: (data: { caseId: string; type: string; details?: string }) => {
      return travelService.request(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-travel'] });
      setShowRequestModal(false);
      setRequestData({ caseId: '', type: 'FLIGHT', details: '' });
      setSuccessMessage('Travel request submitted successfully!');
      setErrorMessage(null);
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: (error: any) => {
      setErrorMessage(error.message || 'Failed to submit travel request. Please try again.');
      setSuccessMessage(null);
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Travel Status</h1>
          <TableSkeleton rows={5} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Travel Status</h1>
          <ErrorDisplay
            error={error instanceof Error ? error : new Error(String(error))}
            onRetry={() => refetch()}
            title="Failed to load travel information"
          />
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'BOOKED':
        return 'bg-blue-100 text-blue-800';
      case 'IN_TRANSIT':
        return 'bg-yellow-100 text-yellow-800';
      case 'PLANNING':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Travel Status</h1>
              <p className="mt-1 text-sm text-gray-600">View your travel plans and arrangements</p>
            </div>
            <button
              onClick={() => setShowRequestModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="h-4 w-4" />
              Request Travel Assistance
            </button>
          </div>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <p className="text-sm text-green-800">{successMessage}</p>
          </div>
        )}

        {/* Error Message */}
        {errorMessage && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <XCircle className="h-5 w-5 text-red-600" />
            <p className="text-sm text-red-800">{errorMessage}</p>
          </div>
        )}

        {/* Travel Request Modal */}
        {showRequestModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Request Travel Assistance</h2>
                  <button
                    onClick={() => {
                      setShowRequestModal(false);
                      setRequestData({ caseId: '', type: 'FLIGHT', details: '' });
                      setErrorMessage(null);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (requestData.caseId && requestData.type) {
                      requestMutation.mutate({
                        caseId: requestData.caseId,
                        type: requestData.type,
                        details: requestData.details || undefined,
                      });
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Case
                    </label>
                    <select
                      value={requestData.caseId}
                      onChange={(e) => setRequestData({ ...requestData, caseId: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a case</option>
                      {casesData?.cases?.map((caseItem) => (
                        <option key={caseItem.id} value={caseItem.id}>
                          {caseItem.treatmentType || 'Case'} - {caseItem.id.slice(0, 8)}...
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Request Type
                    </label>
                    <select
                      value={requestData.type}
                      onChange={(e) => setRequestData({ ...requestData, type: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="FLIGHT">Flight Booking</option>
                      <option value="HOTEL">Hotel Accommodation</option>
                      <option value="VISA">Visa Assistance</option>
                      <option value="TRANSPORT">Local Transportation</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Additional Details (Optional)
                    </label>
                    <textarea
                      value={requestData.details}
                      onChange={(e) => setRequestData({ ...requestData, details: e.target.value })}
                      placeholder="Provide any additional information about your travel needs..."
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowRequestModal(false);
                        setRequestData({ caseId: '', type: 'FLIGHT', details: '' });
                        setErrorMessage(null);
                      }}
                      className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                      disabled={requestMutation.isPending}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={requestMutation.isPending || !requestData.caseId || !requestData.type}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="h-4 w-4" />
                      {requestMutation.isPending ? 'Submitting...' : 'Submit Request'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {data?.travelStatus && data.travelStatus.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {data.travelStatus.map((travel, index) => (
                <div key={travel.caseId || index} className="p-6 hover:bg-gray-50 transition">
                  <div className="flex items-start gap-4">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <Plane className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            Travel Plan
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            Case ID: {travel.caseId?.slice(0, 8) || 'N/A'}...
                          </p>
                        </div>
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(travel.status)}`}>
                          {travel.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {travel.destination && (
                          <div className="flex items-start gap-3">
                            <MapPin className="h-5 w-5 text-gray-500 mt-0.5" />
                            <div>
                              <p className="text-sm text-gray-500">Destination</p>
                              <p className="font-medium text-gray-900">{travel.destination}</p>
                            </div>
                          </div>
                        )}
                        {travel.travelDate && (
                          <div className="flex items-start gap-3">
                            <Calendar className="h-5 w-5 text-gray-500 mt-0.5" />
                            <div>
                              <p className="text-sm text-gray-500">Travel Date</p>
                              <p className="font-medium text-gray-900">
                                {format(new Date(travel.travelDate), 'MMM dd, yyyy')}
                              </p>
                            </div>
                          </div>
                        )}
                        {travel.accommodation && (
                          <div className="flex items-start gap-3">
                            <MapPin className="h-5 w-5 text-gray-500 mt-0.5" />
                            <div>
                              <p className="text-sm text-gray-500">Accommodation</p>
                              <p className="font-medium text-gray-900">{travel.accommodation}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <Plane className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No travel plans</p>
              <p className="text-sm text-gray-500 mt-2">You have no travel arrangements at this time</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
