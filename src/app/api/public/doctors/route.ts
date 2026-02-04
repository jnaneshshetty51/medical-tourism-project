import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/public/doctors - Get all active doctors with optional search and filters
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search') || '';
        const specialization = searchParams.get('specialization') || '';
        const location = searchParams.get('location') || '';
        const minRating = searchParams.get('minRating') || '0';
        const hospitalId = searchParams.get('hospitalId') || '';
        const limit = parseInt(searchParams.get('limit') || '50');
        const offset = parseInt(searchParams.get('offset') || '0');

        // Build where clause
        const where: any = {
            isActive: true,
        };

        // Hospital filter
        if (hospitalId) {
            where.hospitalId = hospitalId;
        }

        // Specialization filter
        if (specialization) {
            where.specialization = {
                contains: specialization,
                mode: 'insensitive',
            };
        }

        // Search filter (name, bio, specialization)
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { bio: { contains: search, mode: 'insensitive' } },
                { specialization: { contains: search, mode: 'insensitive' } },
                { medicalDegree: { contains: search, mode: 'insensitive' } },
            ];
        }

        // Location filter (through hospital)
        if (location) {
            where.hospital = {
                OR: [
                    { city: { contains: location, mode: 'insensitive' } },
                    { state: { contains: location, mode: 'insensitive' } },
                    { country: { contains: location, mode: 'insensitive' } },
                ],
            };
        }

        // Fetch doctors with hospital info
        const [doctors, total] = await Promise.all([
            prisma.doctor.findMany({
                where,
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
                    hospital: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                            city: true,
                            state: true,
                            country: true,
                        },
                    },
                    availability: {
                        where: { isAvailable: true },
                        take: 1,
                    },
                },
                orderBy: [
                    { isFeatured: 'desc' },
                    { avgSatisfaction: 'desc' },
                    { displayOrder: 'asc' },
                    { name: 'asc' },
                ],
                take: limit,
                skip: offset,
            }),
            prisma.doctor.count({ where }),
        ]);

        // Parse JSON fields and format response
        const formattedDoctors = doctors.map((doctor) => ({
            id: doctor.id,
            name: doctor.name,
            specialization: doctor.specialization,
            qualifications: doctor.medicalDegree,
            experience: doctor.yearsExperience,
            photoUrl: doctor.photoUrl,
            bio: doctor.bio,
            languages: typeof doctor.languages === 'string' 
                ? JSON.parse(doctor.languages) 
                : doctor.languages || [],
            averageRating: doctor.avgSatisfaction || 0,
            isAvailable: doctor.availability.length > 0,
            isFeatured: doctor.isFeatured,
            hospital: doctor.hospital ? {
                id: doctor.hospital.id,
                name: doctor.hospital.name,
                slug: doctor.hospital.slug,
                location: `${doctor.hospital.city || ''}, ${doctor.hospital.state || ''}, ${doctor.hospital.country || ''}`.trim().replace(/^,\s*|,\s*$/g, ''),
            } : null,
        }));

        // Filter by rating if specified
        const minRatingNum = parseFloat(minRating);
        const filteredDoctors = minRatingNum > 0
            ? formattedDoctors.filter(d => d.averageRating >= minRatingNum)
            : formattedDoctors;

        return NextResponse.json({
            doctors: filteredDoctors,
            total: minRatingNum > 0 ? filteredDoctors.length : total,
            limit,
            offset,
        });
    } catch (error) {
        console.error('Error fetching doctors:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
