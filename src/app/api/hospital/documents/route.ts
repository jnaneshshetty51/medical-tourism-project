import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

/**
 * GET - Fetch all documents for hospital across all assigned cases
 */
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const { searchParams } = new URL(req.url);
        const search = searchParams.get('search') || '';
        const category = searchParams.get('category') || '';
        const caseId = searchParams.get('caseId') || '';
        const dateFrom = searchParams.get('dateFrom') || '';
        const dateTo = searchParams.get('dateTo') || '';

        // Get all cases assigned to this hospital
        const assignments = await prisma.caseHospitalAssignment.findMany({
            where: {
                hospitalId: hospitalUser.hospitalId,
            },
            select: { caseId: true },
        });

        const caseIds = assignments.map(a => a.caseId);

        if (caseIds.length === 0) {
            return NextResponse.json({ documents: [], total: 0 });
        }

        // Build where clause
        const where: any = {
            visibleToHospital: true,
        };

        if (caseId) {
            where.caseId = caseId;
        } else {
            where.caseId = { in: caseIds };
        }

        if (search) {
            // SQLite doesn't support case-insensitive search natively, but Prisma will handle it
            where.OR = [
                { name: { contains: search } },
                { notes: { contains: search } },
            ];
        }

        if (category) {
            where.category = category;
        }

        if (dateFrom || dateTo) {
            where.createdAt = {};
            if (dateFrom) {
                where.createdAt.gte = new Date(dateFrom);
            }
            if (dateTo) {
                where.createdAt.lte = new Date(dateTo);
            }
        }

        // Get documents
        const [documents, total] = await Promise.all([
            prisma.document.findMany({
                where,
                include: {
                    case: {
                        select: {
                            id: true,
                            treatmentType: true,
                            patient: {
                                select: {
                                    user: {
                                        select: {
                                            id: true,
                                            name: true,
                                            email: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            prisma.document.count({ where }),
        ]);

        return NextResponse.json({
            documents: documents.map(doc => ({
                id: doc.id,
                name: doc.name,
                url: doc.url,
                category: doc.category,
                notes: doc.notes,
                caseId: doc.caseId,
                case: doc.case,
                uploadedBy: doc.uploadedBy,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            })),
            total,
        });
    } catch (error) {
        console.error('Error fetching hospital documents:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

