import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole } from '@/lib/rbac';
import prisma from '@/lib/prisma';
import { logCaseHistory } from '@/lib/notifications';
import { getUnifiedTimeline } from '@/lib/timeline-utils';
import { maskEmail, maskPhone, shouldRevealContactInfo } from '@/lib/privacy';
import { sanitizeCaseForDoctor } from '@/lib/doctor-data-filter';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a doctor
        if (!isDoctorRole(session?.user?.role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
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
        // IMPORTANT: Only fetch clinical data, exclude pricing/quotes/travel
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
                            take: 50, // Get more history for clinical context
                        },
                        // Explicitly exclude: quotes, payments, travelPlan, travelCoordination, hospitalAssignments
                    },
                },
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Access denied or assignment not found' }, { status: 403 });
        }

        // Fetch payments ONLY to check consultation payment status (not amount/details)
        const payments = await prisma.payment.findMany({
            where: {
                caseId,
                status: 'SUCCESS',
                type: { in: ['service_fee', 'booking_advance'] }
            },
            select: {
                id: true, // Only need to know if payment exists, not amount
                status: true,
            },
        });

        const isConsultationPaid = payments.length > 0;

        // Fetch hospital assignment for moderation status (only status, not pricing)
        const hospitalAssignment = await prisma.caseHospitalAssignment.findFirst({
            where: { caseId, hospitalId: doctor.hospitalId },
            select: {
                status: true,
                medicalOpinion: true,
                treatmentPlan: true,
                // Explicitly exclude: quote, pricing, commercial data
            },
        });

        const shouldReveal = shouldRevealContactInfo(assignment.case.status, isConsultationPaid);

        // Build case data with only clinical information
        const caseData = {
            ...assignment.case,
            patient: {
                ...assignment.case.patient,
                email: shouldReveal ? assignment.case.patient.email : maskEmail(assignment.case.patient.email),
                phone: shouldReveal ? assignment.case.patient.phone : maskPhone(assignment.case.patient.phone),
            },
            isConsultationPaid,
            hospitalAssignmentStatus: hospitalAssignment?.status || 'PENDING',
            hospitalMedicalInfo: {
                opinion: hospitalAssignment?.medicalOpinion || null,
                plan: hospitalAssignment?.treatmentPlan || null,
            },
            assignment: {
                role: assignment.role,
                status: assignment.status,
                notes: assignment.notes,
                assignedAt: assignment.assignedAt,
            },
            unifiedTimeline: getUnifiedTimeline(assignment.case, 'DOCTOR'),
        };

        // Sanitize to ensure no commercial data leaks through
        const sanitizedCase = sanitizeCaseForDoctor(caseData, isConsultationPaid);

        return NextResponse.json({ case: sanitizedCase });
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

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a doctor
        if (!isDoctorRole(session?.user?.role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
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

        // Send notifications to patient and admin
        try {
            const { notifyDoctorOpinionSubmitted } = await import('@/lib/notificationService');

            const caseData = await prisma.case.findUnique({
                where: { id: caseId },
                select: {
                    patient: { select: { id: true } },
                    assignedTo: { select: { id: true } },
                },
            });

            if (caseData?.patient?.id) {
                await notifyDoctorOpinionSubmitted(
                    caseId,
                    caseData.patient.id,
                    caseData.assignedTo?.id || null,
                    doctor.name || 'Doctor'
                );
            }
        } catch (notifError) {
            console.error('Error sending notifications:', notifError);
        }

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
