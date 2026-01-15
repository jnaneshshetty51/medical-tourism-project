import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET competitors for a hospital
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'HOSPITAL') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital ID from session
        const hospitalMembership = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalMembership) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const { searchParams } = new URL(req.url);
        const threatLevel = searchParams.get('threatLevel');
        const competitorType = searchParams.get('competitorType');

        const where: any = {
            hospitalId: hospitalMembership.hospitalId,
        };

        if (threatLevel) {
            where.threatLevel = threatLevel;
        }
        if (competitorType) {
            where.competitorType = competitorType;
        }

        const competitors = await prisma.competitorHospital.findMany({
            where,
            orderBy: [
                { threatLevel: 'asc' }, // CRITICAL first
                { name: 'asc' },
            ],
        });

        // Parse JSON fields
        const parsedCompetitors = competitors.map((competitor) => ({
            ...competitor,
            specializations: competitor.specializations ? JSON.parse(competitor.specializations) : [],
            strengths: competitor.strengths ? JSON.parse(competitor.strengths) : [],
            weaknesses: competitor.weaknesses ? JSON.parse(competitor.weaknesses) : [],
            certifications: competitor.certifications ? JSON.parse(competitor.certifications) : [],
        }));

        return NextResponse.json({ competitors: parsedCompetitors });
    } catch (error) {
        console.error('Error fetching competitors:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST - Add a new competitor
export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'HOSPITAL') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const hospitalMembership = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalMembership) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const data = await req.json();

        // Validate required fields
        if (!data.name || !data.location) {
            return NextResponse.json(
                { error: 'Name and location are required' },
                { status: 400 }
            );
        }

        const competitor = await prisma.competitorHospital.create({
            data: {
                hospitalId: hospitalMembership.hospitalId,
                name: data.name,
                location: data.location,
                competitorType: data.competitorType || 'DIRECT',
                threatLevel: data.threatLevel || 'MEDIUM',
                marketShare: data.marketShare,
                patientVolume: data.patientVolume,
                overallRating: data.overallRating,
                specializations: data.specializations ? JSON.stringify(data.specializations) : null,
                strengths: data.strengths ? JSON.stringify(data.strengths) : null,
                weaknesses: data.weaknesses ? JSON.stringify(data.weaknesses) : null,
                certifications: data.certifications ? JSON.stringify(data.certifications) : null,
                website: data.website,
                phone: data.phone,
                email: data.email,
                notes: data.notes,
            },
        });

        return NextResponse.json({ competitor }, { status: 201 });
    } catch (error) {
        console.error('Error creating competitor:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

