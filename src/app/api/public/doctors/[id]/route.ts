import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/public/doctors/[id] - Get individual doctor details
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        if (!id) {
            return NextResponse.json(
                { error: 'Doctor ID is required' },
                { status: 400 }
            );
        }

        const doctor = await prisma.doctor.findUnique({
            where: {
                id,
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
                totalCases: true,
                successfulCases: true,
                hospital: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        city: true,
                        state: true,
                        country: true,
                        address: true,
                        phone: true,
                        email: true,
                        website: true,
                    },
                },
                availability: {
                    where: { isAvailable: true },
                    take: 1,
                },
                testimonials: {
                    where: { isPublished: true },
                    select: {
                        id: true,
                        rating: true,
                        comment: true,
                        patientName: true,
                        createdAt: true,
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                },
            },
        });

        if (!doctor) {
            return NextResponse.json(
                { error: 'Doctor not found' },
                { status: 404 }
            );
        }

        // Parse JSON fields
        const languages = typeof doctor.languages === 'string' 
            ? JSON.parse(doctor.languages) 
            : doctor.languages || [];

        // Format response
        const formattedDoctor = {
            id: doctor.id,
            name: doctor.name,
            specialization: doctor.specialization,
            qualifications: doctor.medicalDegree,
            experience: doctor.yearsExperience,
            photoUrl: doctor.photoUrl,
            bio: doctor.bio,
            languages,
            averageRating: doctor.avgSatisfaction || 0,
            totalCases: doctor.totalCases || 0,
            successfulCases: doctor.successfulCases || 0,
            successRate: doctor.totalCases 
                ? ((doctor.successfulCases || 0) / doctor.totalCases * 100).toFixed(1)
                : '0',
            isAvailable: doctor.availability.length > 0,
            isFeatured: doctor.isFeatured,
            hospital: doctor.hospital ? {
                id: doctor.hospital.id,
                name: doctor.hospital.name,
                slug: doctor.hospital.slug,
                location: `${doctor.hospital.city || ''}, ${doctor.hospital.state || ''}, ${doctor.hospital.country || ''}`.trim().replace(/^,\s*|,\s*$/g, ''),
                address: doctor.hospital.address,
                phone: doctor.hospital.phone,
                email: doctor.hospital.email,
                website: doctor.hospital.website,
            } : null,
            testimonials: doctor.testimonials.map(t => ({
                id: t.id,
                rating: t.rating,
                comment: t.comment,
                patientName: t.patientName,
                date: t.createdAt,
            })),
        };

        return NextResponse.json({ doctor: formattedDoctor });
    } catch (error) {
        console.error('Error fetching doctor:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
