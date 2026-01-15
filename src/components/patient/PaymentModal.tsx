'use client';

import { useState, useEffect } from 'react';
import { X, CreditCard, Wallet, Building2, Smartphone } from 'lucide-react';

declare global {
    interface Window {
        Razorpay: any;
    }
}

interface PaymentModalProps {
    payment: any;
    onClose: () => void;
    onSuccess: () => void;
}

export default function PaymentModal({ payment, onClose, onSuccess }: PaymentModalProps) {
    const [method, setMethod] = useState('card');
    const [partialAmount, setPartialAmount] = useState(payment.amount.toFixed(2));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        // Load Razorpay script
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
        };
    }, []);

    const handlePayment = async () => {
        setLoading(true);
        setError('');

        // Validate partial amount
        const amountToPay = partialAmount ? parseFloat(partialAmount) : payment.amount;
        if (amountToPay <= 0 || amountToPay > payment.amount) {
            setError('Please enter a valid payment amount');
            setLoading(false);
            return;
        }

        try {
            // Initiate payment
            const res = await fetch('/api/patient/payments/initiate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    paymentId: payment.id,
                    method,
                    partialAmount: amountToPay < payment.amount ? amountToPay : null,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to initiate payment');
            }

            // Map method to Razorpay method codes
            const methodMap: Record<string, string> = {
                card: 'card',
                netbanking: 'netbanking',
                wallet: 'wallet',
                upi: 'upi',
            };

            // Open Razorpay checkout
            const options: any = {
                key: data.key,
                amount: data.amount,
                currency: data.currency,
                name: data.name,
                description: payment.label || 'Payment',
                order_id: data.orderId,
                prefill: {
                    name: data.name,
                    email: data.email,
                    contact: data.contact,
                },
                method: methodMap[method] || undefined, // Set payment method
                handler: async function (response: any) {
                    // Verify payment
                    const verifyRes = await fetch('/api/patient/payments/verify', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            paymentId: payment.id,
                        }),
                    });

                    const verifyData = await verifyRes.json();

                    if (verifyRes.ok && verifyData.success) {
                        onSuccess();
                        alert('Payment successful!');
                    } else {
                        setError(verifyData.error || 'Payment verification failed');
                    }
                },
                modal: {
                    ondismiss: function () {
                        setLoading(false);
                    },
                },
                theme: {
                    color: '#0284C7',
                },
            };

            if (window.Razorpay) {
                const razorpay = new window.Razorpay(options);
                razorpay.open();
            } else {
                throw new Error('Razorpay SDK not loaded');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to process payment');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center p-6 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900">Make Payment</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6">
                    {/* Payment Summary */}
                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-gray-600">Amount</span>
                            <span className="text-lg font-bold text-gray-900">
                                {payment.currency} {payment.amount.toFixed(2)}
                            </span>
                        </div>
                        <div className="text-sm text-gray-500">{payment.label || 'Payment'}</div>
                    </div>

                    {/* Partial Payment Option */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Payment Amount
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="number"
                                value={partialAmount}
                                onChange={(e) => setPartialAmount(e.target.value)}
                                placeholder={`Full amount: ${payment.amount.toFixed(2)}`}
                                max={payment.amount}
                                min={0}
                                step="0.01"
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-primary-light"
                            />
                            <button
                                onClick={() => setPartialAmount(payment.amount.toString())}
                                className="px-4 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg"
                            >
                                Full
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                            You can pay a partial amount. Remaining balance will be due later.
                        </p>
                    </div>

                    {/* Payment Method Selection */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            Payment Method
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setMethod('card')}
                                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-colors ${
                                    method === 'card'
                                        ? 'border-primary-light bg-primary/10'
                                        : 'border-gray-200 hover:border-gray-300'
                                }`}
                            >
                                <CreditCard className="w-6 h-6" />
                                <span className="text-sm font-medium">Card</span>
                            </button>
                            <button
                                onClick={() => setMethod('netbanking')}
                                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-colors ${
                                    method === 'netbanking'
                                        ? 'border-primary-light bg-primary/10'
                                        : 'border-gray-200 hover:border-gray-300'
                                }`}
                            >
                                <Building2 className="w-6 h-6" />
                                <span className="text-sm font-medium">Net Banking</span>
                            </button>
                            <button
                                onClick={() => setMethod('wallet')}
                                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-colors ${
                                    method === 'wallet'
                                        ? 'border-primary-light bg-primary/10'
                                        : 'border-gray-200 hover:border-gray-300'
                                }`}
                            >
                                <Wallet className="w-6 h-6" />
                                <span className="text-sm font-medium">Wallet</span>
                            </button>
                            <button
                                onClick={() => setMethod('upi')}
                                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-colors ${
                                    method === 'upi'
                                        ? 'border-primary-light bg-primary/10'
                                        : 'border-gray-200 hover:border-gray-300'
                                }`}
                            >
                                <Smartphone className="w-6 h-6" />
                                <span className="text-sm font-medium">UPI</span>
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handlePayment}
                            disabled={loading}
                            className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Processing...' : 'Pay Now'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

