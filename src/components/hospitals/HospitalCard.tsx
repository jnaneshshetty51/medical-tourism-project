import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Award, CheckCircle2, ArrowRight } from 'lucide-react';

interface HospitalProps {
    name: string;
    city: string;
    badges: string[];
    highlights: string[];
    tags: string[];
    slug: string;
    image: string;
    isPartner?: boolean;
}

export function HospitalCard({ name, city, badges, highlights, tags, slug, image, isPartner = true }: HospitalProps) {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group flex flex-col h-full overflow-hidden">
            <div className="relative h-48 w-full">
                <Image
                    src={image}
                    alt={name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {isPartner && (
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-primary-dark text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider border border-primary/20 shadow-sm">
                        Partner
                    </div>
                )}
            </div>
            <div className="p-5 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-gray-50 flex items-center justify-center text-xl font-bold text-primary-dark border border-gray-100 flex-shrink-0">
                            {name.charAt(0)}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900 text-lg leading-tight group-hover:text-primary-dark transition-colors">
                                {name}
                            </h3>
                            <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
                                <MapPin className="w-3.5 h-3.5" />
                                {city}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-5">
                    {badges.map(badge => (
                        <span key={badge} className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 bg-gray-50 px-2 py-1 rounded border border-gray-100">
                            <Award className="w-3 h-3 text-amber-500" />
                            {badge}
                        </span>
                    ))}
                </div>

                <ul className="space-y-2 mb-6 flex-grow">
                    {highlights.map((highlight, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                            <CheckCircle2 className="w-4 h-4 text-primary-light flex-shrink-0 mt-0.5" />
                            <span className="leading-snug">{highlight}</span>
                        </li>
                    ))}
                </ul>

                <div className="flex flex-wrap gap-1.5 mb-6">
                    {tags.map(tag => (
                        <span key={tag} className="text-[11px] px-2 py-0.5 bg-gray-50 text-gray-500 rounded border border-gray-100">
                            {tag}
                        </span>
                    ))}
                </div>

                <div className="grid grid-cols-2 gap-3 mt-auto">
                    <Link
                        href={`/hospitals/${slug}`}
                        className="flex items-center justify-center px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition-colors"
                    >
                        View Profile
                    </Link>
                    <Link
                        href={`/get-treatment-plan?hospital=${slug}`}
                        className="flex items-center justify-center px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-dark transition-colors"
                    >
                        Get Plan
                        <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
