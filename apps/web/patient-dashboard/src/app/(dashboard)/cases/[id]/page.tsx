'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { casesService } from '@/lib/api/cases';
import { quotesService } from '@/lib/api/quotes';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { CardSkeleton } from '@/components/common/LoadingSkeleton';
import { 
  ArrowLeft, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Building2, 
  DollarSign, 
  FileText,
  MessageSquare,
  Calendar,
  User,
  MapPin,
  X,
  CreditCard,
  TrendingUp,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

export default function CaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const caseId = resolvedParams.id;
  const router = useRouter();
  const queryClient = useQueryClient();

  const [showQuoteComparison, setShowQuoteComparison] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<any>(null);
  const [paymentData, setPaymentData] = useState({ amount: '', type: 'booking_advance', label: '', description: '' });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: caseData, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-case', caseId],
    queryFn: () => casesService.getById(caseId),
    retry: 2,
  });

  const { data: comparisonData, isLoading: isLoadingComparison } = useQuery({
    queryKey: ['quotes-compare', caseId],
    queryFn: () => quotesService.compare(caseId),
    enabled: showQuoteComparison && !!caseId,
    retry: 2,
  });

  const paymentMutation = useMutation({
    mutationFn: (data: { amount?: number; type?: string; label?: string; description?: string }) => 
      quotesService.initiatePayment(selectedQuote?.id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['patient-case', caseId] });
      queryClient.invalidateQueries({ queryKey: ['patient-payments'] });
      setShowPaymentModal(false);
      setPaymentData({ amount: '', type: 'booking_advance', label: '', description: '' });
      setSelectedQuote(null);
      setSuccessMessage(response.message || 'Payment request created successfully!');
      setErrorMessage(null);
      setTimeout(() => setSuccessMessage(null), 5000);
    },
    onError: (error: any) => {
      setErrorMessage(error.message || 'Failed to initiate payment. Please try again.');
      setSuccessMessage(null);
    },
  });

  const handleInitiatePayment = (quote: any) => {
    const avgAmount = quote.costMin && quote.costMax 
      ? ((quote.costMin + quote.costMax) / 2).toFixed(2)
      : '';
    setSelectedQuote(quote);
    setPaymentData({
      amount: avgAmount,
      type: 'booking_advance',
      label: `Payment for ${quote.procedureName || quote.packageName || 'treatment'}`,
      description: `Payment for quote: ${quote.procedureName || quote.packageName || 'treatment'} at ${quote.hospital?.name || 'selected hospital'}`,
    });
    setShowPaymentModal(true);
  };

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    paymentMutation.mutate({
      amount: paymentData.amount ? parseFloat(paymentData.amount) : undefined,
      type: paymentData.type,
      label: paymentData.label || undefined,
      description: paymentData.description || undefined,
    });
  };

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
      case 'CANCELLED':
      case 'CLOSED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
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
                {caseData.treatmentType || 'Treatment Case'}
              </h1>
              <p className="mt-1 text-sm text-gray-600">Case ID: {caseData.id.slice(0, 8)}</p>
            </div>
            <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(caseData.status)}`}>
              {caseData.status}
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Case Overview */}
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
                  <p className="text-sm text-gray-500">Created</p>
                  <p className="font-medium text-gray-900">
                    {format(new Date(caseData.createdAt), 'MMM dd, yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Last Updated</p>
                  <p className="font-medium text-gray-900">
                    {format(new Date(caseData.updatedAt), 'MMM dd, yyyy')}
                  </p>
                </div>
              </div>
            </div>

            {/* Hospital Assignment */}
            {caseData.hospitalAssignments && caseData.hospitalAssignments.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-blue-600" />
                  Assigned Hospital
                </h2>
                <div className="space-y-3">
                  {caseData.hospitalAssignments.map((assignment, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4">
                      <p className="font-medium text-gray-900">
                        {assignment.hospital?.name || 'Hospital'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quotes */}
            {caseData.quotes && caseData.quotes.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    Quotes ({caseData.quotes.length})
                  </h2>
                  {caseData.quotes.length > 1 && (
                    <button
                      onClick={() => setShowQuoteComparison(true)}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition"
                    >
                      <TrendingUp className="h-4 w-4" />
                      Compare Quotes
                    </button>
                  )}
                </div>
                <div className="space-y-3">
                  {caseData.quotes.map((quote) => (
                    <div key={quote.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <p className="font-medium text-gray-900">
                              {quote.hospital?.name || 'Hospital'}
                            </p>
                            {quote.procedureName && (
                              <span className="text-xs text-gray-500">({quote.procedureName})</span>
                            )}
                          </div>
                          {quote.costMin && quote.costMax && (
                            <p className="text-sm text-gray-600">
                              {quote.currency || '$'} {quote.costMin.toLocaleString()} - {quote.costMax.toLocaleString()}
                            </p>
                          )}
                          {quote.status === 'ACCEPTED' && (
                            <button
                              onClick={() => handleInitiatePayment(quote)}
                              className="mt-3 flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
                            >
                              <CreditCard className="h-4 w-4" />
                              Initiate Payment
                            </button>
                          )}
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          quote.status === 'ACCEPTED' ? 'bg-green-100 text-green-800' :
                          quote.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {quote.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Payments */}
            {caseData.payments && caseData.payments.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-blue-600" />
                  Payments ({caseData.payments.length})
                </h2>
                <div className="space-y-3">
                  {caseData.payments.map((payment) => (
                    <div key={payment.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-gray-900">
                            {payment.currency} {payment.amount.toLocaleString()}
                          </p>
                          <p className="text-sm text-gray-600 mt-1">Payment ID: {payment.id.slice(0, 8)}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          payment.status === 'SUCCESS' ? 'bg-green-100 text-green-800' :
                          payment.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {payment.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Link
                  href={`/messages?caseId=${caseId}`}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <MessageSquare className="h-4 w-4" />
                  View Messages
                </Link>
                <Link
                  href={`/documents?caseId=${caseId}`}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <FileText className="h-4 w-4" />
                  View Documents
                </Link>
                <Link
                  href={`/payments?caseId=${caseId}`}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <DollarSign className="h-4 w-4" />
                  View Payments
                </Link>
                <Link
                  href={`/appointments?caseId=${caseId}`}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <Calendar className="h-4 w-4" />
                  View Appointments
                </Link>
              </div>
            </div>

            {/* Case Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Case Information</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-500">Case ID</p>
                  <p className="font-mono text-gray-900">{caseData.id}</p>
                </div>
                <div>
                  <p className="text-gray-500">Treatment Type</p>
                  <p className="font-medium text-gray-900">{caseData.treatmentType || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-500">Status</p>
                  <p className="font-medium text-gray-900">{caseData.status}</p>
                </div>
                <div>
                  <p className="text-gray-500">Stage</p>
                  <p className="font-medium text-gray-900">{caseData.stage}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success/Error Messages */}
      {successMessage && (
        <div className="fixed bottom-4 right-4 max-w-md bg-green-50 border border-green-200 rounded-lg shadow-lg p-4 flex items-start gap-3 z-50">
          <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-green-800">{successMessage}</p>
            <Link href="/payments" className="text-xs text-green-600 hover:text-green-700 mt-1 inline-block">
              View Payments →
            </Link>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-green-400 hover:text-green-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="fixed bottom-4 right-4 max-w-md bg-red-50 border border-red-200 rounded-lg shadow-lg p-4 flex items-start gap-3 z-50">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-800">{errorMessage}</p>
          </div>
          <button onClick={() => setErrorMessage(null)} className="text-red-400 hover:text-red-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Quote Comparison Modal */}
      {showQuoteComparison && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full my-8">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Compare Quotes</h2>
                <button
                  onClick={() => setShowQuoteComparison(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {isLoadingComparison ? (
                <div className="py-12 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-4 text-gray-600">Loading quotes...</p>
                </div>
              ) : comparisonData?.quotes && comparisonData.quotes.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Hospital</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Package</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Price Range</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Inclusions</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparisonData.quotes.map((quote) => (
                        <tr key={quote.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              {quote.hospital?.logo && (
                                <img src={quote.hospital.logo} alt={quote.hospital.name} className="h-8 w-8 rounded" />
                              )}
                              <div>
                                <p className="font-medium text-gray-900">{quote.hospital?.name || 'N/A'}</p>
                                {quote.hospital?.city && (
                                  <p className="text-xs text-gray-500">{quote.hospital.city}</p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <p className="text-sm text-gray-900">{quote.packageName || quote.procedureName || 'N/A'}</p>
                          </td>
                          <td className="py-4 px-4">
                            {quote.costMin && quote.costMax ? (
                              <div>
                                <p className="font-medium text-gray-900">
                                  {quote.currency || '$'} {quote.costMin.toLocaleString()} - {quote.costMax.toLocaleString()}
                                </p>
                                <p className="text-xs text-gray-500">
                                  Avg: {quote.currency || '$'} {((quote.costMin + quote.costMax) / 2).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                </p>
                              </div>
                            ) : (
                              <span className="text-gray-400">N/A</span>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            {quote.inclusions && quote.inclusions.length > 0 ? (
                              <ul className="text-xs text-gray-600 space-y-1">
                                {quote.inclusions.slice(0, 3).map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-1">
                                    <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                                {quote.inclusions.length > 3 && (
                                  <li className="text-gray-400">+{quote.inclusions.length - 3} more</li>
                                )}
                              </ul>
                            ) : (
                              <span className="text-gray-400 text-xs">No inclusions listed</span>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              quote.status === 'ACCEPTED' ? 'bg-green-100 text-green-800' :
                              quote.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {quote.status}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            {quote.status === 'ACCEPTED' && (
                              <button
                                onClick={() => {
                                  setShowQuoteComparison(false);
                                  handleInitiatePayment(quote);
                                }}
                                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
                              >
                                <CreditCard className="h-3 w-3" />
                                Pay
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center">
                  <p className="text-gray-600">No quotes available for comparison.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Payment Initiation Modal */}
      {showPaymentModal && selectedQuote && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Initiate Payment</h2>
                <button
                  onClick={() => {
                    setShowPaymentModal(false);
                    setSelectedQuote(null);
                    setPaymentData({ amount: '', type: 'booking_advance', label: '', description: '' });
                    setErrorMessage(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Quote Details</p>
                <p className="font-medium text-gray-900">{selectedQuote.hospital?.name || 'Hospital'}</p>
                {selectedQuote.costMin && selectedQuote.costMax && (
                  <p className="text-sm text-gray-600 mt-1">
                    {selectedQuote.currency || '$'} {selectedQuote.costMin.toLocaleString()} - {selectedQuote.costMax.toLocaleString()}
                  </p>
                )}
              </div>

              <form onSubmit={handleSubmitPayment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Amount <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                      {selectedQuote.currency || '$'}
                    </span>
                    <input
                      type="number"
                      value={paymentData.amount}
                      onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                      min={selectedQuote.costMin || 0}
                      max={selectedQuote.costMax || undefined}
                      step="0.01"
                      required
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter amount"
                    />
                  </div>
                  {selectedQuote.costMin && selectedQuote.costMax && (
                    <p className="mt-1 text-xs text-gray-500">
                      Range: {selectedQuote.currency || '$'} {selectedQuote.costMin.toLocaleString()} - {selectedQuote.costMax.toLocaleString()}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Type
                  </label>
                  <select
                    value={paymentData.type}
                    onChange={(e) => setPaymentData({ ...paymentData, type: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="booking_advance">Booking Advance</option>
                    <option value="partial">Partial Payment</option>
                    <option value="full">Full Payment</option>
                    <option value="deposit">Deposit</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Label
                  </label>
                  <input
                    type="text"
                    value={paymentData.label}
                    onChange={(e) => setPaymentData({ ...paymentData, label: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Payment label"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    value={paymentData.description}
                    onChange={(e) => setPaymentData({ ...paymentData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Additional notes"
                  />
                </div>

                {errorMessage && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-800">{errorMessage}</p>
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPaymentModal(false);
                      setSelectedQuote(null);
                      setPaymentData({ amount: '', type: 'booking_advance', label: '', description: '' });
                      setErrorMessage(null);
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                    disabled={paymentMutation.isPending}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={paymentMutation.isPending || !paymentData.amount}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CreditCard className="h-4 w-4" />
                    {paymentMutation.isPending ? 'Creating...' : 'Create Payment Request'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
