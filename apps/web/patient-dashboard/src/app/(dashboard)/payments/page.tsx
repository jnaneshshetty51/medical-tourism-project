'use client';

import { useQuery } from '@tanstack/react-query';
import { paymentsService } from '@/lib/api/payments';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { DollarSign, Clock, CheckCircle, AlertCircle, CreditCard } from 'lucide-react';
import { format } from 'date-fns';

export default function PaymentsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-payments'],
    queryFn: () => paymentsService.getAll(),
    retry: 2,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Payments</h1>
          <TableSkeleton rows={5} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Payments</h1>
          <ErrorDisplay
            error={error instanceof Error ? error : new Error(String(error))}
            onRetry={() => refetch()}
            title="Failed to load payments"
          />
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
      case 'PAID':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'OVERDUE':
        return 'bg-red-100 text-red-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
      case 'PAID':
        return <CheckCircle className="h-4 w-4" />;
      case 'OVERDUE':
      case 'FAILED':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const totalPending = data?.payments
    ?.filter((p) => p.status === 'PENDING')
    .reduce((sum, p) => sum + p.amount, 0) || 0;

  const totalPaid = data?.payments
    ?.filter((p) => p.status === 'COMPLETED' || p.status === 'PAID')
    .reduce((sum, p) => sum + p.amount, 0) || 0;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Payments</h1>
          <p className="mt-1 text-sm text-gray-600">View and manage your payments</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-50 p-2 rounded-lg">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {data?.payments?.[0]?.currency || 'USD'} {totalPending.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="bg-green-50 p-2 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Paid</p>
                <p className="text-2xl font-bold text-gray-900">
                  {data?.payments?.[0]?.currency || 'USD'} {totalPaid.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 p-2 rounded-lg">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Payments</p>
                <p className="text-2xl font-bold text-gray-900">{data?.payments?.length || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Payments List */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Payment History</h2>
          </div>
          {data?.payments && data.payments.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {data.payments.map((payment) => (
                <div key={payment.id} className="p-6 hover:bg-gray-50 transition">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="bg-blue-50 p-2 rounded-lg">
                          <CreditCard className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Payment #{payment.id.slice(0, 8)}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            Case ID: {payment.caseId.slice(0, 8)}...
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-gray-900">
                            {payment.currency} {payment.amount.toLocaleString()}
                          </p>
                          <span className={`mt-1 inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(payment.status)}`}>
                            {getStatusIcon(payment.status)}
                            {payment.status}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                        <div>
                          <p className="text-gray-500">Created</p>
                          <p className="font-medium text-gray-900">
                            {format(new Date(payment.createdAt), 'MMM dd, yyyy')}
                          </p>
                        </div>
                        {payment.dueDate && (
                          <div>
                            <p className="text-gray-500">Due Date</p>
                            <p className="font-medium text-gray-900">
                              {format(new Date(payment.dueDate), 'MMM dd, yyyy')}
                            </p>
                          </div>
                        )}
                        {payment.paymentMethod && (
                          <div>
                            <p className="text-gray-500">Method</p>
                            <p className="font-medium text-gray-900">{payment.paymentMethod}</p>
                          </div>
                        )}
                      </div>
                      {payment.status === 'PENDING' && (
                        <div className="mt-4">
                          <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                            Pay Now
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No payments found</p>
              <p className="text-sm text-gray-500 mt-2">You have no payment records</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
