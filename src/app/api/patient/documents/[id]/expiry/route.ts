import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// PUT update document expiry date
export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const { expiresAt } = await req.json();

        // Get document and verify ownership
        const document = await prisma.document.findUnique({
            where: { id },
            include: {
                case: {
                    select: {
                        patientId: true,
                    },
                },
            },
        });

        if (!document) {
            return NextResponse.json({ error: 'Document not found' }, { status: 404 });
        }

        // Only patient or admin can update expiry
        if (document.case.patientId !== session.user.id && session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const updatedDocument = await prisma.document.update({
            where: { id },
            data: {
                expiresAt: expiresAt ? new Date(expiresAt) : null,
                expiryWarningSent: false, // Reset warning flag when expiry is updated
            },
        });

        return NextResponse.json({ document: updatedDocument });
    } catch (error) {
        console.error('Error updating document expiry:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// GET document expiry status
export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const document = await prisma.document.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                expiresAt: true,
                expiryWarningSent: true,
            },
        });

        if (!document) {
            return NextResponse.json({ error: 'Document not found' }, { status: 404 });
        }

        const now = new Date();
        const isExpired = document.expiresAt ? new Date(document.expiresAt) < now : false;
        const daysUntilExpiry = document.expiresAt
            ? Math.ceil((new Date(document.expiresAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
            : null;
        const isExpiringSoon = daysUntilExpiry !== null && daysUntilExpiry <= 30 && daysUntilExpiry > 0;

        return NextResponse.json({
            expiresAt: document.expiresAt,
            isExpired,
            isExpiringSoon,
            daysUntilExpiry,
            expiryWarningSent: document.expiryWarningSent,
        });
    } catch (error) {
        console.error('Error fetching document expiry:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

