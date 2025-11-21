import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const hospitals = await prisma.hospital.findMany({
            orderBy: { name: 'asc' },
            include: {
                destination: {
                    select: { name: true }
                }
            }
        });

        return NextResponse.json({ hospitals });
    } catch (error) {
        console.error('Error fetching hospitals:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, slug, type, city, tagline, overview, accreditations, bedCount, specialties, flagshipTreatments, suitableFor, airportInfo, internalContact, websiteUrl, isPartner, destinationId, heroImage, logo, seoTitle, seoDesc } = body;

        if (!name || !slug || !city) {
            return NextResponse.json({ error: 'Name, Slug, and City are required' }, { status: 400 });
        }

        const hospital = await prisma.hospital.create({
            data: {
                name,
                slug,
                type,
                city,
                tagline,
                overview,
                accreditations,
                bedCount: bedCount ? parseInt(bedCount) : null,
                specialties,
                flagshipTreatments,
                suitableFor,
                airportInfo,
                internalContact,
                websiteUrl,
                isPartner: isPartner || false,
                destinationId: destinationId || null,
                heroImage,
                logo,
                seoTitle,
                seoDesc,
            },
        });

        return NextResponse.json({ hospital });
    } catch (error) {
        console.error('Error creating hospital:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
