import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';
import { sendEmail } from '@/lib/email';
import { caseStatusEmail } from '@/lib/email-templates';
import { sendCaseUpdateSMS } from '@/lib/sms-templates';

/**
 * POST /api/hospital/cases/[id]/accept
 * Allows a hospital to accept a pending case assignment.
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id: caseId } = await params;

        // Find the pending assignment for this hospital
        const assignment = await prisma.caseHospitalAssignment.findFirst({
            where: {
                caseId,
                hospitalId,
                status: 'PENDING',
            },
        });

        if (!assignment) {
            return NextResponse.json(
                { error: 'No pending assignment found' },
                { status: 404 }
            );
        }

        // Update assignment status to APPROVED
        await prisma.caseHospitalAssignment.update({
            where: { id: assignment.id },
            data: { status: 'APPROVED' },
        });

        // Update case status to UNDER_REVIEW
        await prisma.case.update({
            where: { id: caseId },
            data: { status: 'UNDER_REVIEW' },
        });

        // Log case history
        await logCaseHistory(
            caseId,
            'HOSPITAL_ACCEPTED',
            'Hospital accepted the case assignment',
            session?.user?.email || 'HOSPITAL'
        );

        // Notify patient about case status change
        try {
            const caseWithPatient = await prisma.case.findUnique({
                where: { id: caseId },
                include: {
                    patient: { select: { id: true, name: true, email: true, phone: true } },
                },
            });
            if (caseWithPatient?.patient) {
                const { patient } = caseWithPatient;
                const dashboardUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/cases/${caseId}`;
                if (patient.email) {
                    const tpl = caseStatusEmail({
                        patientName: patient.name || 'Patient',
                        caseId,
                        caseName: caseWithPatient.treatmentType || 'Your Case',
                        newStatus: 'UNDER_REVIEW',
                        message: 'A hospital has accepted your case and is now reviewing it.',
                        dashboardUrl,
                    });
                    await sendEmail(patient.email, tpl.subject, tpl.html);
                }
                if (patient.phone) {
                    await sendCaseUpdateSMS({
                        to: patient.phone,
                        patientName: patient.name || 'Patient',
                        caseId,
                        newStatus: 'UNDER_REVIEW',
                        dashboardUrl,
                    }).catch(() => { /* non-blocking */ });
                }
            }
        } catch (notifError) {
            console.error('Error sending case accept notifications:', notifError);
        }

        return NextResponse.json({ success: true, message: 'Case accepted successfully' });
    } catch (error: any) {
        console.error('Error accepting case:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
