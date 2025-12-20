'use client';

import { useState } from 'react';
import { User, FileText, Stethoscope, ChevronDown, ChevronUp, MapPin } from 'lucide-react';

interface Doctor {
    id: string;
    name: string;
    specialization: string;
    photoUrl?: string | null;
    yearsExperience?: number | null;
    medicalDegree?: string | null;
    hospitalId: string;
}

interface HospitalAssignment {
    id: string;
    status: string;
    medicalOpinion?: string | null;
    treatmentPlan?: string | null;
    hospital: {
        id: string;
        name: string;
        city?: string | null;
    };
    // Derived from caseAssignments in parent
    assignedDoctor?: Doctor;
}

interface ClinicalOpinionsListProps {
    assignments: HospitalAssignment[];
    onViewQuote?: (hospitalId: string) => void;
}

export default function ClinicalOpinionsList({ assignments, onViewQuote }: ClinicalOpinionsListProps) {
    // Filter only assignments that have an opinion or are approved
    const activeAssignments = assignments.filter(a =>
        a.medicalOpinion || a.treatmentPlan || a.status === 'APPROVED'
    );

    const [expandedIds, setExpandedIds] = useState<Set<string>>(
        new Set(activeAssignments.map(a => a.id))
    );

    const toggleExpand = (id: string) => {
        const newSet = new Set(expandedIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setExpandedIds(newSet);
    };

    if (activeAssignments.length === 0) {
        return null; // Don't show section if no opinions yet
    }

    return (
        <div className="space-y-6 mb-8">
            <div className="flex items-center gap-2 mb-4">
                <Stethoscope className="w-6 h-6 text-emerald-600" />
                <h2 className="text-xl font-bold text-gray-800">Clinical Assessment & Medical Opinions</h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
                {activeAssignments.map((assignment) => {
                    const isExpanded = expandedIds.has(assignment.id);
                    const doctor = assignment.assignedDoctor;

                    return (
                        <div key={assignment.id} className="bg-white rounded-xl shadow-sm border border-emerald-100 overflow-hidden transition-all hover:shadow-md">
                            {/* Header */}
                            <div
                                className="p-5 bg-gradient-to-r from-emerald-50/50 to-white flex items-start justify-between cursor-pointer"
                                onClick={() => toggleExpand(assignment.id)}
                            >
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                                        {doctor?.photoUrl ? (
                                            <img src={doctor.photoUrl} alt={doctor.name} className="w-full h-full rounded-full object-cover" />
                                        ) : (
                                            <span className="text-emerald-700 font-bold text-lg">
                                                {assignment.hospital.name.charAt(0)}
                                            </span>
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            {doctor ? `Dr. ${doctor.name}` : assignment.hospital.name}
                                        </h3>
                                        <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                                            {doctor && (
                                                <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-xs font-medium">
                                                    {doctor.specialization}
                                                </span>
                                            )}
                                            <span className="flex items-center gap-1">
                                                <MapPin className="w-3 h-3" />
                                                {assignment.hospital.city || assignment.hospital.name}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <button className="text-gray-400 hover:text-gray-600">
                                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                </button>
                            </div>

                            {/* Content */}
                            {isExpanded && (
                                <div className="p-5 border-t border-emerald-50 space-y-5">
                                    {/* Medical Opinion */}
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm uppercase tracking-wide">
                                            <FileText className="w-4 h-4" />
                                            Medical Opinion
                                        </div>
                                        <div className="bg-slate-50 p-4 rounded-lg text-gray-700 leading-relaxed text-sm">
                                            {assignment.medicalOpinion || "Pending detailed medical opinion."}
                                        </div>
                                    </div>

                                    {/* Treatment Plan */}
                                    {assignment.treatmentPlan && (
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm uppercase tracking-wide">
                                                <div className="w-4 h-4 rounded-full border-2 border-emerald-600 flex items-center justify-center">
                                                    <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />
                                                </div>
                                                Proposed Treatment Plan
                                            </div>
                                            <div className="bg-slate-50 p-4 rounded-lg text-gray-700 leading-relaxed text-sm whitespace-pre-wrap">
                                                {assignment.treatmentPlan}
                                            </div>
                                        </div>
                                    )}

                                    {/* Action Footer */}
                                    <div className="pt-4 flex justify-end">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onViewQuote?.(assignment.hospital.id);
                                            }}
                                            className="text-sm font-medium text-emerald-600 hover:text-emerald-700 border border-emerald-200 hover:border-emerald-300 bg-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                                        >
                                            View Commercial Quote & Costs →
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
