import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession, ensureCaseAccess } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';
import { sendEmail } from '@/lib/email';
import { caseStatusEmail } from '@/lib/email-templates';
import { sendCaseUpdateSMS } from '@/lib/sms-templates';

/**
 * PATCH /api/hospital/cases/[id]/treatment-status
 * Allows a hospital to update real-time treatment progress for a case.
 */
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id: caseId } = await params;

        // Ensure hospital has access to this case
        await ensureCaseAccess(caseId, hospitalId);

        const body = await request.json();
        const {
            admissionCompleted,
            surgeryCompleted,
            icuTransfer,
            hasComplications,
            expectedDischargeDate,
            status,
        } = body;

        // Build update payload
        const updateData: Record<string, any> = {
            recoveryProgress: JSON.stringify({
                admissionCompleted: admissionCompleted ?? false,
                surgeryCompleted: surgeryCompleted ?? false,
                icuTransfer: icuTransfer ?? false,
                hasComplications: hasComplications ?? false,
                expectedDischargeDate: expectedDischargeDate || null,
                lastUpdated: new Date().toISOString(),
            }),
        };

        // Optionally update the case status if provided
        if (status && typeof status === 'string') {
            updateData.status = status;
        }

        await prisma.case.update({
            where: { id: caseId },
            data: updateData,
        });

        // Log case history
        await logCaseHistory(
            caseId,
            'TREATMENT_STATUS_UPDATED',
            'Hospital updated the treatment status',
            session?.user?.email || 'HOSPITAL'
        );

        // Notify patient if a formal status change was made
        if (status && typeof status === 'string') {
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
                            newStatus: status,
                            dashboardUrl,
                        });
                        await sendEmail(patient.email, tpl.subject, tpl.html);
                    }
                    if (patient.phone) {
                        await sendCaseUpdateSMS({
                            to: patient.phone,
                            patientName: patient.name || 'Patient',
                            caseId,
                            newStatus: status,
                            dashboardUrl,
                        }).catch(() => { /* non-blocking */ });
                    }
                }
            } catch (notifError) {
                console.error('Error sending treatment status notifications:', notifError);
            }
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error updating treatment status:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
