'use client';

import { AdmissionGuide } from '@/lib/carePlan';
import { Building2, Phone, FileText } from 'lucide-react';

interface HospitalAdmissionGuideProps {
    guide: AdmissionGuide;
}

export function HospitalAdmissionGuide({ guide }: HospitalAdmissionGuideProps) {
    return (
        <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/10/50 p-4">
                <Building2 className="w-5 h-5 text-primary mt-1" />
                <p className="text-sm text-blue-900">{guide.overview}</p>
            </div>

            <div>
                <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-2">
                    Key Contacts
                </h4>
                <div className="space-y-2">
                    {guide.contact.map((contact) => (
                        <div
                            key={contact.title}
                            className="flex items-center gap-2 rounded-lg border border-gray-200 p-2 text-sm text-gray-700"
                        >
                            <Phone className="w-4 h-4 text-gray-500" />
                            <span className="font-medium">{contact.title}:</span>
                            <span>{contact.value}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div>
                <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-2">
                    Arrival Steps
                </h4>
                <div className="space-y-2">
                    {guide.arrivalSteps.map((step, index) => (
                        <div key={step.id} className="flex items-start gap-3">
                            <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center text-xs font-semibold">
                                {index + 1}
                            </span>
                            <div>
                                <p className="text-sm font-medium text-gray-800">{step.label}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div>
                <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-2">
                    Documents to Carry
                </h4>
                <ul className="space-y-1">
                    {guide.documents.map((doc) => (
                        <li key={doc} className="flex items-center gap-2 text-sm text-gray-700">
                            <FileText className="w-4 h-4 text-gray-400" /> {doc}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

