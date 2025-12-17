'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Stethoscope, Award, Star, Clock } from 'lucide-react';

interface Doctor {
    id: string;
    name: string;
    specialization: string;
    qualifications?: string;
    experience?: number;
    photoUrl?: string;
    bio?: string;
    averageRating?: number;
    tags?: string[];
    isAvailable?: boolean;
}

interface DoctorListProps {
    hospitalSlug: string;
}

export default function DoctorList({ hospitalSlug }: DoctorListProps) {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await fetch(`/api/hospitals/${hospitalSlug}/doctors`);
                if (!response.ok) throw new Error('Failed to load doctors');
                const data = await response.json();
                setDoctors(data.doctors || []);
            } catch (err) {
                console.error(err);
                setError('Unable to load medical team.');
            } finally {
                setLoading(false);
            }
        };

        if (hospitalSlug) {
            fetchDoctors();
        }
    }, [hospitalSlug]);

    if (loading) {
        return (
            <div className="py-12 flex justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (error) {
        return <div className="text-center text-red-500 py-8">{error}</div>;
    }

    if (doctors.length === 0) {
        return (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <Stethoscope className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Medical team information coming soon.</p>
            </div>
        );
    }

    return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => (
                <div
                    key={doctor.id}
                    className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:border-primary/20 transition-all duration-300"
                >
                    <div className="p-6">
                        <div className="flex items-start gap-4 mb-4">
                            <div className="relative w-20 h-20 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border-2 border-white shadow-md group-hover:scale-105 transition-transform">
                                {doctor.photoUrl ? (
                                    <Image
                                        src={doctor.photoUrl}
                                        alt={doctor.name}
                                        fill
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-2xl">
                                        👨‍⚕️
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-gray-900 text-lg truncate group-hover:text-primary transition-colors">
                                    {doctor.name}
                                </h3>
                                <p className="text-primary font-medium text-sm mb-1 truncate">
                                    {doctor.specialization.replace(/_/g, ' ')}
                                </p>
                                {doctor.qualifications && (
                                    <p className="text-xs text-gray-500 truncate">
                                        {doctor.qualifications}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Stats/Badges */}
                        <div className="flex items-center gap-3 mb-4 text-sm text-gray-600">
                            {doctor.experience && (
                                <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
                                    <Award className="w-4 h-4 text-orange-500" />
                                    <span>{doctor.experience}+ Years</span>
                                </div>
                            )}
                            {doctor.averageRating && doctor.averageRating > 0 && (
                                <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
                                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                    <span>{doctor.averageRating.toFixed(1)}</span>
                                </div>
                            )}
                        </div>

                        {/* Bio Preview */}
                        {doctor.bio && (
                            <p className="text-gray-600 text-sm line-clamp-3 mb-4 min-h-[60px]">
                                {doctor.bio}
                            </p>
                        )}

                        {/* Action */}
                        <button className="w-full py-2.5 rounded-xl border border-primary/20 text-primary font-medium hover:bg-primary hover:text-white transition-all text-sm flex items-center justify-center gap-2">
                            <Clock className="w-4 h-4" />
                            Check Availability
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
