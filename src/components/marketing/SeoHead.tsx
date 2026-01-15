import Head from 'next/head';

interface SeoHeadProps {
    title: string;
    description: string;
    image?: string;
    url?: string;
    type?: string;
    schema?: object;
}

export function SeoHead({ title, description, image, url, type = 'website', schema }: SeoHeadProps) {
    const siteName = 'AstraVeda Global Care';
    const fullTitle = `${title} | ${siteName}`;
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://astraveda.com';
    const fullUrl = url ? `${baseUrl}${url}` : baseUrl;
    const fullImage = image ? (image.startsWith('http') ? image : `${baseUrl}${image}`) : `${baseUrl}/og-image.jpg`;

    return (
        <>
            <title>{fullTitle}</title>
            <meta name="description" content={description} />

            {/* Open Graph */}
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={fullImage} />
            <meta property="og:url" content={fullUrl} />
            <meta property="og:type" content={type} />
            <meta property="og:site_name" content={siteName} />

            {/* Twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={fullImage} />

            {/* Structured Data (JSON-LD) */}
            {schema && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
                />
            )}
        </>
    );
}
