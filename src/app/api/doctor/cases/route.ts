import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { sanitizeCaseListForDoctor } from '@/lib/doctor-data-filter';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a doctor
        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Find the doctor record associated with this user
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Find assignments for this doctor
        const assignments = await prisma.caseAssignment.findMany({
            where: { doctorId: doctor.id },
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                name: true,
                                email: true,
                                country: true,
                            },
                        },
                    },
                },
            },
            orderBy: { assignedAt: 'desc' },
        });

        // Flatten the response for easier consumption in the dashboard
        // IMPORTANT: Only include clinical data, exclude pricing/quotes/travel
        const cases = assignments.map(a => {
            // Calculate SLA deadline (example: 48 hours from assignment for review cases)
            let slaDeadline: string | undefined;
            if (a.case.status === 'PENDING_OPINION' || a.case.status === 'REVIEW') {
                const deadline = new Date(a.assignedAt);
                deadline.setHours(deadline.getHours() + 48); // 48 hour SLA
                slaDeadline = deadline.toISOString();
            }

            // Generate anonymized patient ID
            const patientId = a.case.patientId || a.case.id;
            const anonymizedId = patientId.slice(-6).toUpperCase();

            return {
                assignmentId: a.id,
                role: a.role,
                assignmentStatus: a.status,
                assignedAt: a.assignedAt,
                notes: a.notes,
                id: a.case.id,
                status: a.case.status,
                treatmentType: a.case.treatmentType,
                referenceNumber: a.case.referenceNumber,
                createdAt: a.case.createdAt,
                updatedAt: a.case.updatedAt,
                slaDeadline,
                patient: {
                    name: a.case.patient?.name || 'Unknown Patient',
                    country: a.case.patient?.country || null,
                    anonymizedId,
                },
                // Explicitly exclude: quotes, payments, travelPlan, travelCoordination, hospitalAssignments
            };
        });

        // Sanitize to ensure no commercial data leaks through
        const sanitizedCases = sanitizeCaseListForDoctor(cases);

        return NextResponse.json({ cases: sanitizedCases });
    } catch (error: any) {
        console.error('Error fetching doctor cases:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
