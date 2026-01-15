import { MetadataRoute } from 'next';
import { prisma } from '@medical-tourism-project/shared-utilities';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://astraveda.com';

    // Static routes
    const routes = [
        '',
        '/about',
        '/treatments',
        '/destinations',
        '/hospitals',
        '/blog',
        '/contact',
        '/login',
        '/signup',
    ].map((route) => ({
        url: `${baseUrl}${route}`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 1,
    }));

    // Dynamic routes (Treatments)
    const treatments = await prisma.treatment.findMany({ select: { slug: true, updatedAt: true } });
    const treatmentRoutes = treatments.map((t) => ({
        url: `${baseUrl}/treatments/${t.slug}`,
        lastModified: t.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    }));

    // Dynamic routes (Destinations)
    const destinations = await prisma.destination.findMany({ select: { slug: true, updatedAt: true } });
    const destinationRoutes = destinations.map((d) => ({
        url: `${baseUrl}/destinations/${d.slug}`,
        lastModified: d.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    }));

    // Dynamic routes (Hospitals)
    const hospitals = await prisma.hospital.findMany({ select: { slug: true, updatedAt: true } });
    const hospitalRoutes = hospitals.map((h) => ({
        url: `${baseUrl}/hospitals/${h.slug}`,
        lastModified: h.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    }));

    // Dynamic routes (Blog Posts)
    const posts = await prisma.blogPost.findMany({ select: { slug: true, updatedAt: true } });
    const postRoutes = posts.map((p) => ({
        url: `${baseUrl}/blog/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
    }));

    return [...routes, ...treatmentRoutes, ...destinationRoutes, ...hospitalRoutes, ...postRoutes];
}
