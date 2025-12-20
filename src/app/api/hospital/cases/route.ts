import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { maskEmail } from '@/lib/privacy';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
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

        const where: any = {
            hospitalId: hospitalUser.hospitalId,
        };

        if (status) {
            where.status = status;
        }

        const assignments = await prisma.caseHospitalAssignment.findMany({
            where,
            include: {
                case: {
                    select: {
                        id: true,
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
            status: assignment.status,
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
