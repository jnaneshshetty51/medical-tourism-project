
import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospitals/[slug]/doctors
export async function GET(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const { slug } = await params;

        if (!slug) {
            return NextResponse.json(
                { error: 'Hospital slug is required' },
                { status: 400 }
            );
        }

        // 1. Find the hospital by slug
        const hospital = await prisma.hospital.findUnique({
            where: { slug },
            select: { id: true, name: true }
        });

        if (!hospital) {
            return NextResponse.json(
                { error: 'Hospital not found' },
                { status: 404 }
            );
        }

        // 2. Fetch active doctors for this hospital
        const doctors = await prisma.doctor.findMany({
            where: {
                hospitalId: hospital.id,
                isActive: true,
            },
            select: {
                id: true,
                name: true,
                specialization: true,
                medicalDegree: true,
                yearsExperience: true,
                photoUrl: true,
                bio: true,
                languages: true,
                isFeatured: true,
                avgSatisfaction: true,
                availability: {
                    where: { isAvailable: true },
                    take: 1
                }
            },
            orderBy: [
                { isFeatured: 'desc' },
                { displayOrder: 'asc' },
                { name: 'asc' }
            ]
        });

        // Parse any JSON fields if necessary (languages is likely stored as stringified JSON in some setups, checking schema...)
        // Based on previous view of route.ts, languages is stringified.

        const parsedDoctors = doctors.map(doc => ({
            ...doc,
            qualifications: doc.medicalDegree,
            experience: doc.yearsExperience,
            languages: typeof doc.languages === 'string' ? JSON.parse(doc.languages) : doc.languages,
            averageRating: doc.avgSatisfaction,
            // Create a derived available boolean
            isAvailable: doc.availability.length > 0
        }));

        return NextResponse.json({ doctors: parsedDoctors });

    } catch (error) {
        console.error('Error fetching doctors:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
