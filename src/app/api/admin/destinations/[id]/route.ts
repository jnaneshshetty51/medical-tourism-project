import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const destination = await prisma.destination.findUnique({
            where: { id },
        });

        if (!destination) {
            return NextResponse.json({ error: 'Destination not found' }, { status: 404 });
        }

        return NextResponse.json({ destination });
    } catch (error) {
        console.error('Error fetching destination:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { name, slug, tagline, overview, medicalStrengths, popularTreatments, keyHospitals, connectivity, environment, stayOptions, heroImage, seoTitle, seoDesc } = body;

        const destination = await prisma.destination.update({
            where: { id },
            data: {
                name,
                slug,
                tagline,
                overview,
                medicalStrengths,
                popularTreatments,
                keyHospitals,
                connectivity,
                environment,
                stayOptions,
                heroImage,
                seoTitle,
                seoDesc,
            },
        });

        return NextResponse.json({ destination });
    } catch (error) {
        console.error('Error updating destination:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        await prisma.destination.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting destination:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
