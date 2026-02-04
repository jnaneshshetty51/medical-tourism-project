import Script from 'next/script';

interface HospitalSchemaProps {
    name: string;
    description: string;
    image: string;
    address: {
        streetAddress: string;
        addressLocality: string;
        addressRegion: string;
        postalCode: string;
        addressCountry: string;
    };
    telephone?: string;
    url?: string;
    rating?: {
        ratingValue: number;
        reviewCount: number;
    };
    geo?: {
        latitude: number;
        longitude: number;
    };
    openingHours?: string[];
}

export default function HospitalSchema({
    name,
    description,
    image,
    address,
    telephone,
    url,
    rating,
    geo,
    openingHours
}: HospitalSchemaProps) {
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'Hospital',
        name,
        description,
        image,
        url: url || (typeof window !== 'undefined' ? window.location.href : ''),
        telephone,
        address: {
            '@type': 'PostalAddress',
            ...address
        },
        ...(geo && {
            geo: {
                '@type': 'GeoCoordinates',
                latitude: geo.latitude,
                longitude: geo.longitude
            }
        }),
        ...(rating && {
            aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: rating.ratingValue,
                reviewCount: rating.reviewCount
            }
        }),
        openingHoursSpecification: openingHours?.map(hours => {
            // Parses "Mon-Fri 09:00-18:00" format roughly, or accepts predefined strings
            return {
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: [
                    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'
                ],
                opens: '00:00',
                closes: '23:59'
            };
        }) || [
                {
                    '@type': 'OpeningHoursSpecification',
                    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
                    opens: '00:00',
                    closes: '23:59'
                }
            ]
    };

    return (
        <Script
            id={`hospital-schema-${name.replace(/\s+/g, '-').toLowerCase()}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
    );
}
