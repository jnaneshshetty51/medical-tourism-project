import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

/**
 * PUT /api/admin/doctors/[id]/verify
 * Approve or reject doctor verification
 */
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { action, notes, rejectionReason } = body; // action: "APPROVE" or "REJECT"

        if (!['APPROVE', 'REJECT', 'REQUEST_REVISION'].includes(action)) {
            return NextResponse.json(
                { error: 'Invalid action. Must be APPROVE, REJECT, or REQUEST_REVISION' },
                { status: 400 }
            );
        }

        const doctor = await prisma.doctor.findUnique({
            where: { id },
            include: {
                verification: true,
            },
        });

        if (!doctor) {
            return NextResponse.json(
                { error: 'Doctor not found' },
                { status: 404 }
            );
        }

        // Verify that verification record exists and is under review
        if (!doctor.verification) {
            return NextResponse.json(
                { error: 'Doctor verification record not found. Please complete verification review first.' },
                { status: 400 }
            );
        }

        if (doctor.verification.status !== 'UNDER_REVIEW') {
            return NextResponse.json(
                { error: `Doctor verification is ${doctor.verification.status}, cannot ${action}` },
                { status: 400 }
            );
        }

        // Update verification status
        const updateData: any = {
            reviewedBy: session.user?.id || null,
            reviewedAt: new Date(),
            reviewNotes: notes || doctor.verification.reviewNotes || null,
        };

        let doctorStatus = '';
        let doctorIsVerified = false;

        if (action === 'APPROVE') {
            // Check minimum requirements
            const minRequirements = [
                doctor.verification.medicalDegreeVerified,
                doctor.verification.licenseVerified,
                doctor.verification.specializationVerified,
            ];

            if (!minRequirements.every(Boolean)) {
                return NextResponse.json(
                    { error: 'Cannot approve: Medical degree, license, and specialization must all be verified' },
                    { status: 400 }
                );
            }

            updateData.status = 'VERIFIED';
            updateData.verificationDate = new Date();
            doctorStatus = 'VERIFIED';
            doctorIsVerified = true;
        } else if (action === 'REJECT') {
            updateData.status = 'REJECTED';
            doctorStatus = 'REJECTED';
            doctorIsVerified = false;
        } else if (action === 'REQUEST_REVISION') {
            updateData.status = 'PENDING';
            doctorStatus = 'REVISION_REQUESTED';
            doctorIsVerified = false;
        }

        if (rejectionReason) {
            updateData.reviewNotes = (updateData.reviewNotes || '') + `\n\nRejection Reason: ${rejectionReason}`;
        }

        // Update verification record
        await prisma.doctorVerification.update({
            where: { doctorId: id },
            data: updateData,
        });

        // Update doctor record
        await prisma.doctor.update({
            where: { id },
            data: {
                verificationStatus: doctorStatus,
                isVerified: doctorIsVerified,
                verifiedAt: action === 'APPROVE' ? new Date() : null,
                verifiedBy: action === 'APPROVE' ? session.user?.id : null,
                verificationNotes: notes || null,
                rejectionReason: action === 'REJECT' ? rejectionReason : null,
            },
        });

        // Create audit log
        await prisma.auditLog.create({
            data: {
                userId: session.user?.id || null,
                action: `DOCTOR_VERIFICATION_${action}`,
                resource: 'Doctor',
                resourceId: id,
                details: JSON.stringify({
                    doctorName: doctor.name,
                    action,
                    notes,
                    rejectionReason: action === 'REJECT' ? rejectionReason : null,
                }),
            },
        });

        return NextResponse.json({
            success: true,
            message: `Doctor verification ${action.toLowerCase()}d successfully`,
        });
    } catch (error) {
        console.error('Error verifying doctor:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

