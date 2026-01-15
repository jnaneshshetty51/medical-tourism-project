import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET /api/doctor/appointments
 * Get all appointments for the authenticated doctor
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        // Find the doctor record
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Get all case assignments for this doctor
        const assignments = await prisma.caseAssignment.findMany({
            where: { doctorId: doctor.id },
            select: { caseId: true },
        });

        const caseIds = assignments.map((a) => a.caseId);

        if (caseIds.length === 0) {
            return NextResponse.json({ appointments: [] });
        }

        const where: any = {
            caseId: { in: caseIds },
        };

        if (status && status !== 'all') {
            where.status = status;
        }

        if (startDate || endDate) {
            where.date = {};
            if (startDate) where.date.gte = new Date(startDate);
            if (endDate) where.date.lte = new Date(endDate);
        }

        const appointments = await prisma.appointment.findMany({
            where,
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        referenceNumber: true,
                        patient: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
            orderBy: { date: 'desc' },
        });

        return NextResponse.json({ appointments });
    } catch (error) {
        console.error('Error fetching doctor appointments:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
