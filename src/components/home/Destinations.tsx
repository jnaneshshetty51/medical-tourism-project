import Link from 'next/link';
import Image from 'next/image';

const destinations = [
    {
        name: 'Bangalore',
        tagline: 'Superspeciality hub with tertiary-care centres',
        specialties: 'Cardiac, Oncology, Organ Transplant',
        slug: 'bangalore',
        image: '/images/city_bangalore.png'
    },
    {
        name: 'Udupi',
        tagline: 'Coastal town with multi-speciality hospitals',
        specialties: 'Orthopedics, General Surgery',
        slug: 'udupi',
        image: '/images/city_udupi.png'
    },
    {
        name: 'Mangalore',
        tagline: 'Educational and medical hub',
        specialties: 'Dental, Eye Care, ENT',
        slug: 'mangalore',
        image: '/images/city_mangalore.png'
    },
    {
        name: 'Mysuru',
        tagline: 'Heritage city with modern healthcare',
        specialties: 'Wellness, Ayurveda, Cardiac',
        slug: 'mysuru',
        image: '/images/city_mysuru.png'
    },
    {
        name: 'Hubli-Dharwad',
        tagline: 'Emerging medical center of North Karnataka',
        specialties: 'General Medicine, Trauma',
        slug: 'hubli',
        image: '/images/city_hubli.png'
    }
];

export function Destinations() {
    return (
        <section className="py-16 md:py-24 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Featured Destinations</h2>
                    <p className="text-gray-600">World-class healthcare hubs in Karnataka.</p>
                </div>

                <div className="flex overflow-x-auto pb-8 gap-6 snap-x">
                    {destinations.map((dest) => (
                        <Link
                            key={dest.slug}
                            href={`/destinations/${dest.slug}`}
                            className="min-w-[300px] md:min-w-[350px] snap-center group relative rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all"
                        >
                            <div className="h-48 relative">
                                <Image
                                    src={dest.image}
                                    alt={dest.name}
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                                <div className="absolute bottom-4 left-4 text-white">
                                    <h3 className="text-2xl font-bold">{dest.name}</h3>
                                </div>
                            </div>
                            <div className="bg-white p-6 h-full">
                                <p className="text-gray-600 text-sm mb-3 font-medium">{dest.tagline}</p>
                                <div className="inline-block px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-500 font-medium">
                                    {dest.specialties}
                                </div>
                                <div className="mt-4 text-primary text-sm font-semibold group-hover:translate-x-1 transition-transform inline-flex items-center">
                                    View city details →
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
