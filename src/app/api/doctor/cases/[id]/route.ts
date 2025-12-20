import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { logCaseHistory } from '@/lib/notifications';
import { getUnifiedTimeline } from '@/lib/timeline-utils';
import { maskEmail, maskPhone, shouldRevealContactInfo } from '@/lib/privacy';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'DOCTOR') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;

        // Find the doctor record associated with this user
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Verify doctor is assigned to this case
        const assignment = await prisma.caseAssignment.findFirst({
            where: { caseId, doctorId: doctor.id },
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                name: true,
                                email: true,
                                phone: true,
                                country: true,
                                image: true,
                            },
                        },
                        files: {
                            where: { visibleToHospital: true }, // Doctors see what hospital sees
                            orderBy: { createdAt: 'desc' },
                        },
                        messages: {
                            orderBy: { createdAt: 'desc' },
                            take: 20,
                            include: {
                                sender: {
                                    select: { name: true, role: true }
                                }
                            }
                        },
                        history: {
                            orderBy: { createdAt: 'desc' },
                            take: 20,
                        },
                        payments: {
                            orderBy: { createdAt: 'desc' },
                        },
                        hospitalAssignments: {
                            include: {
                                hospital: {
                                    select: { name: true }
                                }
                            }
                        }
                    },
                },
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Access denied or assignment not found' }, { status: 403 });
        }

        // Fetch payments for consultation status
        const payments = await prisma.payment.findMany({
            where: {
                caseId,
                status: 'SUCCESS',
                type: { in: ['service_fee', 'booking_advance'] }
            }
        });

        const isConsultationPaid = payments.length > 0;

        // Fetch hospital assignment for moderation status
        const hospitalAssignment = await prisma.caseHospitalAssignment.findFirst({
            where: { caseId, hospitalId: doctor.hospitalId },
        });

        const shouldReveal = shouldRevealContactInfo(assignment.case.status, isConsultationPaid);

        const result = {
            id: assignment.case.id,
            status: assignment.case.status,
            treatmentType: assignment.case.treatmentType,
            medicalInfo: assignment.case.medicalInfo ? JSON.parse(assignment.case.medicalInfo) : null,
            patient: {
                ...assignment.case.patient,
                email: shouldReveal ? assignment.case.patient.email : maskEmail(assignment.case.patient.email),
                phone: shouldReveal ? assignment.case.patient.phone : maskPhone(assignment.case.patient.phone),
            },
            isConsultationPaid,
            hospitalAssignmentStatus: (hospitalAssignment as any)?.status || 'PENDING',
            hospitalMedicalInfo: {
                opinion: (hospitalAssignment as any)?.medicalOpinion,
                plan: (hospitalAssignment as any)?.treatmentPlan,
            },
            assignment: {
                role: assignment.role,
                status: assignment.status,
                notes: assignment.notes,
                assignedAt: assignment.assignedAt,
            },
            history: assignment.case.history,
            documents: assignment.case.files,
            messages: assignment.case.messages,
            unifiedTimeline: getUnifiedTimeline(assignment.case, 'DOCTOR')
        };

        return NextResponse.json({ case: result });
    } catch (error: any) {
        console.error('Error fetching doctor case detail:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'DOCTOR') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;
        const body = await request.json();
        const { medicalOpinion, treatmentPlan } = body;

        // Find the doctor record associated with this user
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Verify doctor is assigned to this case
        const assignment = await prisma.caseAssignment.findFirst({
            where: { caseId, doctorId: doctor.id },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Access denied or assignment not found' }, { status: 403 });
        }

        // Update the Hospital Assignment with the doctor's input
        const hospitalAssignment = await prisma.caseHospitalAssignment.findFirst({
            where: { caseId, hospitalId: doctor.hospitalId },
        });

        if (!hospitalAssignment) {
            return NextResponse.json({ error: 'Hospital assignment not found' }, { status: 404 });
        }

        const updatedHospitalAssignment = await prisma.caseHospitalAssignment.update({
            where: { id: hospitalAssignment.id },
            data: {
                medicalOpinion,
                treatmentPlan,
                status: 'SUBMITTED', // Set to submitted for Admin moderation
            } as any,
        });

        await logCaseHistory(
            caseId,
            'DOCTOR_OPINION_SUBMITTED',
            `Dr. ${doctor.name} submitted a medical opinion and treatment plan`,
            doctor.hospital.name
        );

        return NextResponse.json({
            success: true,
            assignment: updatedHospitalAssignment
        });
    } catch (error: any) {
        console.error('Error submitting doctor opinion:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
