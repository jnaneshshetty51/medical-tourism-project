import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isHospitalRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { maskEmail } from '@/lib/privacy';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/hospital', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a hospital
        if (!isHospitalRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Hospital access required' },
                { status: 403 }
            );
        }

        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const { searchParams } = new URL(req.url);
        const limit = parseInt(searchParams.get('limit') || '50');
        const status = searchParams.get('status');
        const search = searchParams.get('search');
        const treatmentType = searchParams.get('treatmentType');
        const country = searchParams.get('country');
        const dateFrom = searchParams.get('dateFrom');
        const dateTo = searchParams.get('dateTo');

        const where: any = {
            hospitalId: hospitalUser.hospitalId,
        };

        if (status && status !== 'all') {
            where.status = status;
        }

        // Build case filters
        const caseWhere: any = {};

        if (treatmentType && treatmentType !== 'all') {
            caseWhere.treatmentType = { contains: treatmentType, mode: 'insensitive' };
        }

        if (country && country !== 'all') {
            caseWhere.OR = [
                { destinationCity: { contains: country, mode: 'insensitive' } },
                { destinationCountry: { contains: country, mode: 'insensitive' } },
            ];
        }

        if (dateFrom || dateTo) {
            caseWhere.createdAt = {};
            if (dateFrom) {
                caseWhere.createdAt.gte = new Date(dateFrom);
            }
            if (dateTo) {
                const toDate = new Date(dateTo);
                toDate.setHours(23, 59, 59, 999);
                caseWhere.createdAt.lte = toDate;
            }
        }

        if (search) {
            const searchConditions = [
                { id: { contains: search, mode: 'insensitive' } },
                { treatmentType: { contains: search, mode: 'insensitive' } },
                { destinationCity: { contains: search, mode: 'insensitive' } },
                {
                    patient: {
                        OR: [
                            { name: { contains: search, mode: 'insensitive' } },
                            { email: { contains: search, mode: 'insensitive' } },
                        ],
                    },
                },
            ];

            if (caseWhere.OR) {
                caseWhere.AND = [
                    { OR: caseWhere.OR },
                    { OR: searchConditions },
                ];
                delete caseWhere.OR;
            } else {
                caseWhere.OR = searchConditions;
            }
        }

        // Apply case filters if any
        if (Object.keys(caseWhere).length > 0) {
            where.case = caseWhere;
        }

        const assignments = await prisma.caseHospitalAssignment.findMany({
            where,
            include: {
                case: {
                    select: {
                        id: true,
                        referenceNumber: true,
                        treatmentType: true,
                        destinationCity: true,
                        status: true,
                        createdAt: true,
                        patient: {
                            select: {
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                hospital: {
                    select: {
                        name: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });

        const cases = assignments.map((assignment) => ({
            id: assignment.id,
            caseId: assignment.caseId,
            ref: assignment.case.referenceNumber || assignment.case.id.substring(0, 8).toUpperCase(),
            status: assignment.case.status, // Use case status for the kanban board, not assignment status
            assignmentStatus: assignment.status,
            treatmentType: assignment.case.treatmentType,
            destinationCity: assignment.case.destinationCity,
            patientName: assignment.case.patient?.name,
            patientEmail: maskEmail(assignment.case.patient?.email), // Masked by default in list view
            hospitalName: assignment.hospital.name,
            instructions: assignment.instructions,
            dueDate: assignment.dueDate,
            createdAt: assignment.createdAt,
        }));

        return NextResponse.json({ cases });
    } catch (error) {
        console.error('Error fetching hospital cases:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
