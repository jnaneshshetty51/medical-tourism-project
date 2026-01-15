'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    caseId: string;
    amount: number;
    currency?: string;
    onSuccess: () => void;
    patientName?: string;
    patientEmail?: string;
    patientPhone?: string;
}

const loadScript = (src: string) => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

export function PaymentModal({
    isOpen,
    onClose,
    caseId,
    amount,
    currency = 'USD',
    onSuccess,
    patientName,
    patientEmail,
    patientPhone,
}: PaymentModalProps) {
    const [loading, setLoading] = useState(false);
    const [patientData, setPatientData] = useState<{
        name?: string;
        email?: string;
        phone?: string;
    } | null>(null);

    // Fetch patient data if not provided via props
    const fetchPatientData = async () => {
        if (patientName && patientEmail && patientPhone) {
            return { name: patientName, email: patientEmail, phone: patientPhone };
        }

        if (patientData) {
            return patientData;
        }

        try {
            const caseRes = await fetch(`/api/admin/cases/${caseId}`);
            if (caseRes.ok) {
                const caseData = await caseRes.json();
                const patient = caseData.case?.patient;
                if (patient) {
                    const data = {
                        name: patient.name || '',
                        email: patient.email || '',
                        phone: patient.phone || '',
                    };
                    setPatientData(data);
                    return data;
                }
            }
        } catch (error) {
            console.error('Error fetching patient data:', error);
        }

        return {
            name: patientName || '',
            email: patientEmail || '',
            phone: patientPhone || '',
        };
    };

    const handlePayment = async () => {
        setLoading(true);
        try {
            const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
            if (!res) {
                alert('Razorpay SDK failed to load. Are you online?');
                return;
            }

            // Get patient data
            const patient = await fetchPatientData();

            // 1. Create Order
            const orderRes = await fetch('/api/finance/razorpay/order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount,
                    currency,
                    caseId,
                    notes: { description: 'Medical Service Payment' },
                }),
            });
            const order = await orderRes.json();

            if (order.error) throw new Error(order.error);

            // 2. Initialize Razorpay
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
                amount: order.amount,
                currency: order.currency,
                name: 'AstraVeda Global Care',
                description: 'Medical Service Payment',
                order_id: order.id,
                handler: async function (response: any) {
                    // 3. Verify Payment
                    const verifyRes = await fetch('/api/finance/razorpay/verify', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        }),
                    });
                    const verifyData = await verifyRes.json();
                    if (verifyData.status === 'success') {
                        alert('Payment Successful!');
                        onSuccess();
                        onClose();
                    } else {
                        alert('Payment Verification Failed');
                    }
                },
                prefill: {
                    name: patient.name || 'Patient',
                    email: patient.email || '',
                    contact: patient.phone || '',
                },
                theme: {
                    color: '#3399cc',
                },
            };

            const rzp1 = new (window as any).Razorpay(options);
            rzp1.open();
        } catch (error) {
            console.error('Payment Error:', error);
            alert('Payment Failed');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-full max-w-md relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
                    <X className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-bold mb-4">Make Payment</h2>
                <div className="mb-4">
                    <p className="text-gray-600">Amount to Pay:</p>
                    <p className="text-2xl font-bold">{currency} {amount}</p>
                </div>
                <button
                    onClick={handlePayment}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Processing...' : 'Pay Now'}
                </button>
            </div>
        </div>
    );
}
