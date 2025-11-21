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
        const treatment = await prisma.treatment.findUnique({
            where: { id },
        });

        if (!treatment) {
            return NextResponse.json({ error: 'Treatment not found' }, { status: 404 });
        }

        return NextResponse.json({ treatment });
    } catch (error) {
        console.error('Error fetching treatment:', error);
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
        const { name, slug, tagline, overview, whyIndia, procedures, costs, stayInfo, recovery, popularCities, heroImage, seoTitle, seoDesc } = body;

        const treatment = await prisma.treatment.update({
            where: { id },
            data: {
                name,
                slug,
                tagline,
                overview,
                whyIndia,
                procedures,
                costs,
                stayInfo,
                recovery,
                popularCities,
                heroImage,
                seoTitle,
                seoDesc,
            },
        });

        return NextResponse.json({ treatment });
    } catch (error) {
        console.error('Error updating treatment:', error);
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
        await prisma.treatment.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting treatment:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
