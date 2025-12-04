import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const caseData = await prisma.case.findUnique({
            where: {
                id: id,
            },
            include: {
                patient: true,
                quotes: {
                    include: {
                        hospital: {
                            select: {
                                id: true,
                                slug: true,
                                name: true,
                                city: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                payments: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                files: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                notes: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                history: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
            },
        });

        if (!caseData) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        // Verify the case belongs to the logged-in patient
        if (caseData.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        return NextResponse.json({ case: caseData });
    } catch (error) {
        console.error('Error fetching case:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
