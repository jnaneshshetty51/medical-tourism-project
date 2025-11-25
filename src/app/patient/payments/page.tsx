'use client';

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { useState, useEffect } from 'react';
import { Download, CreditCard, CheckCircle, Clock, AlertCircle, Filter, DollarSign, TrendingUp, X, RefreshCw } from 'lucide-react';
import PaymentModal from '@/components/patient/PaymentModal';
import RefundModal from '@/components/patient/RefundModal';
import { patientNavLinks } from '@/lib/patientNav';

export default function PaymentsPage() {
    const [payments, setPayments] = useState<any[]>([]);
    const [summary, setSummary] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        status: '',
        type: '',
        startDate: '',
        endDate: '',
    });
    const [showFilters, setShowFilters] = useState(false);
    const [selectedPayment, setSelectedPayment] = useState<any>(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showRefundModal, setShowRefundModal] = useState(false);
    const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

    const fetchPayments = async () => {
        try {
            const params = new URLSearchParams();
            if (filters.status) params.append('status', filters.status);
            if (filters.type) params.append('type', filters.type);
            if (filters.startDate) params.append('startDate', filters.startDate);
            if (filters.endDate) params.append('endDate', filters.endDate);

            const res = await fetch(`/api/patient/payments?${params.toString()}`);
            const data = await res.json();
            setPayments(data.payments || []);
            setSummary(data.summary || null);
        } catch (error) {
            console.error('Error fetching payments:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayments();

        // Poll for payment status updates every 10 seconds for pending payments
        const interval = setInterval(() => {
            const hasPending = payments.some((p) => p.status === 'PENDING');
            if (hasPending) {
                fetchPayments();
            }
        }, 10000);
        setPollingInterval(interval);

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [filters]);

    // Handle paymentId query parameter to auto-open payment modal
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const paymentId = urlParams.get('paymentId');
        if (paymentId && payments.length > 0) {
            const payment = payments.find((p) => p.id === paymentId);
            if (payment && payment.status === 'PENDING') {
                setSelectedPayment(payment);
                setShowPaymentModal(true);
                // Clean up URL
                window.history.replaceState({}, '', '/patient/payments');
            }
        }
    }, [payments]);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'SUCCESS':
                return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'PENDING':
                return <Clock className="w-5 h-5 text-yellow-500" />;
            case 'FAILED':
                return <AlertCircle className="w-5 h-5 text-red-500" />;
            default:
                return <CreditCard className="w-5 h-5 text-gray-400" />;
        }
    };

    const getStatusBadge = (status: string) => {
        const baseClasses = 'px-2 py-1 rounded-full text-xs font-medium';
        switch (status) {
            case 'SUCCESS':
                return <span className={`${baseClasses} bg-green-100 text-green-800`}>Success</span>;
            case 'PENDING':
                return <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>Pending</span>;
            case 'FAILED':
                return <span className={`${baseClasses} bg-red-100 text-red-800`}>Failed</span>;
            default:
                return <span className={`${baseClasses} bg-gray-100 text-gray-800`}>{status}</span>;
        }
    };

    const handleInitiatePayment = (payment: any) => {
        setSelectedPayment(payment);
        setShowPaymentModal(true);
    };

    const handleRefundRequest = (payment: any) => {
        setSelectedPayment(payment);
        setShowRefundModal(true);
    };

    const handlePaymentSuccess = () => {
        setShowPaymentModal(false);
        setSelectedPayment(null);
        fetchPayments();
    };

    const handleRefundSuccess = () => {
        setShowRefundModal(false);
        setSelectedPayment(null);
        fetchPayments();
    };

    const handleDownloadInvoice = async (paymentId: string) => {
        try {
            const res = await fetch(`/api/patient/payments/${paymentId}/invoice`);
            if (!res.ok) {
                throw new Error('Unable to download invoice');
            }
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `invoice-${paymentId.slice(0, 8)}.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Invoice download failed', error);
            alert('Unable to download invoice right now.');
        }
    };

    const clearFilters = () => {
        setFilters({
            status: '',
            type: '',
            startDate: '',
            endDate: '',
        });
    };

    return (
        <DashboardLayout
            navLinks={patientNavLinks}
            title="Payments"
        >
            <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Payment History</h1>
                        <p className="text-gray-500">Track your payments and download invoices.</p>
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                        <Filter className="w-4 h-4" />
                        Filters
                    </button>
                </div>

                {/* Summary Cards */}
                {summary && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Total Paid</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        ${summary.totalPaid.toFixed(2)}
                                    </p>
                                </div>
                                <DollarSign className="w-8 h-8 text-green-500" />
                            </div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Pending</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        ${summary.pendingAmount.toFixed(2)}
                                    </p>
                                </div>
                                <Clock className="w-8 h-8 text-yellow-500" />
                            </div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Successful</p>
                                    <p className="text-2xl font-bold text-gray-900">{summary.successful}</p>
                                </div>
                                <CheckCircle className="w-8 h-8 text-green-500" />
                            </div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Total Payments</p>
                                    <p className="text-2xl font-bold text-gray-900">{summary.total}</p>
                                </div>
                                <TrendingUp className="w-8 h-8 text-blue-500" />
                            </div>
                        </div>
                    </div>
                )}

                {/* Filters */}
                {showFilters && (
                    <div className="bg-white p-4 rounded-lg shadow border border-gray-200 mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Status
                                </label>
                                <select
                                    value={filters.status}
                                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">All Status</option>
                                    <option value="PENDING">Pending</option>
                                    <option value="SUCCESS">Success</option>
                                    <option value="FAILED">Failed</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Type
                                </label>
                                <select
                                    value={filters.type}
                                    onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">All Types</option>
                                    <option value="booking_advance">Booking Advance</option>
                                    <option value="service_fee">Service Fee</option>
                                    <option value="treatment_payment">Treatment Payment</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    value={filters.startDate}
                                    onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    value={filters.endDate}
                                    onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={clearFilters}
                                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                            >
                                Clear Filters
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {loading ? (
                <div className="text-gray-500 text-center py-12">Loading payments...</div>
            ) : payments.length === 0 ? (
                <div className="bg-white rounded-lg shadow border border-gray-200 p-12 text-center">
                    <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No payment history found.</p>
                </div>
            ) : (
                <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Description
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Amount
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {payments.map((payment) => (
                                <tr key={payment.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(payment.createdAt).toLocaleDateString()}
                                        <div className="text-xs text-gray-400">
                                            {new Date(payment.createdAt).toLocaleTimeString()}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-medium text-gray-900">
                                            {payment.label || 'Payment'}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                            {payment.case?.treatmentType || 'N/A'}
                                        </div>
                                        {payment.type && (
                                            <div className="text-xs text-gray-400 mt-1">
                                                Type: {payment.type.replace('_', ' ')}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-semibold text-gray-900">
                                            {payment.currency} {payment.amount.toFixed(2)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(payment.status)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex items-center justify-end gap-2">
                                            {payment.status === 'PENDING' && (
                                                <button
                                                    onClick={() => handleInitiatePayment(payment)}
                                                    className="text-blue-600 hover:text-blue-900 px-3 py-1 rounded hover:bg-blue-50"
                                                >
                                                    Pay Now
                                                </button>
                                            )}
                                            {payment.status === 'SUCCESS' && (
                                                <button
                                                    onClick={() => handleDownloadInvoice(payment.id)}
                                                    className="text-blue-600 hover:text-blue-900 flex items-center gap-1 px-3 py-1 rounded hover:bg-blue-50"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    Receipt
                                                </button>
                                            )}
                                            {payment.status === 'SUCCESS' && !payment.refunds?.length && (
                                                <button
                                                    onClick={() => handleRefundRequest(payment)}
                                                    className="text-orange-600 hover:text-orange-900 px-3 py-1 rounded hover:bg-orange-50"
                                                >
                                                    Request Refund
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showPaymentModal && selectedPayment && (
                <PaymentModal
                    payment={selectedPayment}
                    onClose={() => {
                        setShowPaymentModal(false);
                        setSelectedPayment(null);
                    }}
                    onSuccess={handlePaymentSuccess}
                />
            )}

            {showRefundModal && selectedPayment && (
                <RefundModal
                    payment={selectedPayment}
                    onClose={() => {
                        setShowRefundModal(false);
                        setSelectedPayment(null);
                    }}
                    onSuccess={handleRefundSuccess}
                />
            )}
        </DashboardLayout>
    );
}
