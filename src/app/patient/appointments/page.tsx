'use client';

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { AppointmentListEnhanced } from '@/components/patient/AppointmentListEnhanced';
import { AppointmentRequestModal } from '@/components/patient/AppointmentRequestModal';
import { QuickAppointmentScheduler } from '@/components/patient/QuickAppointmentScheduler';
import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { patientNavLinks } from '@/lib/patientNav';

export default function AppointmentsPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeCaseId, setActiveCaseId] = useState<string>('');
    const [cases, setCases] = useState<any[]>([]);

    useEffect(() => {
        // Fetch active cases to allow selecting which case to book for
        fetch('/api/patient/cases')
            .then(res => res.json())
            .then(data => {
                if (data.cases && data.cases.length > 0) {
                    setCases(data.cases);
                    setActiveCaseId(data.cases[0].id);
                }
            });
    }, []);

    return (
        <DashboardLayout
            navLinks={patientNavLinks}
            title="Appointments"
        >
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Appointments</h1>
                    <p className="text-gray-500">Manage your consultations and follow-ups.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    disabled={cases.length === 0}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                    <Plus className="w-4 h-4" />
                    Request Appointment
                </button>
            </div>

            {cases.length > 0 ? (
                <QuickAppointmentScheduler
                    cases={cases.map((c) => ({
                        id: c.id,
                        treatmentType: c.treatmentType,
                        destinationCity: c.destinationCity,
                    }))}
                    onScheduled={() => {
                        setIsModalOpen(false);
                        window.location.reload();
                    }}
                />
            ) : (
                <div className="border border-dashed rounded-lg p-6 text-center text-gray-500 mb-8">
                    Add a treatment plan to start booking appointments.
                </div>
            )}

            <AppointmentListEnhanced />

            {activeCaseId && (
                <AppointmentRequestModal
                    caseId={activeCaseId}
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onRequestComplete={() => window.location.reload()} // Simple reload to refresh list
                />
            )}
        </DashboardLayout>
    );
}
