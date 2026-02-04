import React from 'react';

export const JsonLd = ({ data }: { data: Record<string, any> }) => {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
    );
};

export const OrganizationSchema = () => {
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'MedicalBusiness', // More specific than Organization for medical tourism
        name: 'AstraVeda Global Care',
        url: process.env.NEXT_PUBLIC_APP_URL || 'https://astraveda.com',
        logo: `${process.env.NEXT_PUBLIC_APP_URL || 'https://astraveda.com'}/logo.png`,
        contactPoint: {
            '@type': 'ContactPoint',
            telephone: '+91 8660025993',
            contactType: 'customer service',
            areaServed: 'World',
            availableLanguage: ['English', 'Arabic', 'Russian', 'French'],
        },
        address: {
            '@type': 'PostalAddress',
            addressCountry: 'India',
        },
        sameAs: [
            'https://www.facebook.com/astraveda',
            'https://twitter.com/astraveda',
            'https://www.linkedin.com/company/astraveda',
            'https://www.instagram.com/astraveda',
        ],
    };

    return <JsonLd data={schema} />;
};

export const WebsiteSchema = () => {
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'AstraVeda Global Care',
        url: process.env.NEXT_PUBLIC_APP_URL || 'https://astraveda.com',
        potentialAction: {
            '@type': 'SearchAction',
            target: {
                '@type': 'EntryPoint',
                urlTemplate: `${process.env.NEXT_PUBLIC_APP_URL || 'https://astraveda.com'}/search?q={search_term_string}`,
            },
            'query-input': 'required name=search_term_string',
        },
    };

    return <JsonLd data={schema} />;
};
