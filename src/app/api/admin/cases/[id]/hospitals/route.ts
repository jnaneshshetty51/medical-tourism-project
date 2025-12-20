import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { logCaseHistory } from '@/lib/notifications';
import { sendEmail } from '@/lib/email';
import { createNotification } from '@/lib/notificationService';
import { validatePatientProfile } from '@/lib/profile-validation';
import { calculateHospitalPerformance } from '@/lib/hospital-performance';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;

        // Check profile completeness before assignment
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            select: { id: true, treatmentType: true, status: true, patientId: true },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        const validation = await validatePatientProfile(caseRecord.patientId, caseId);
        if (!validation.isValid) {
            return NextResponse.json({
                error: 'Incomplete Patient Profile',
                details: validation.missingFields,
                code: 'PROFILE_INCOMPLETE'
            }, { status: 400 });
        }

        const body = await request.json();
        const { hospitalId, instructions, dueDate } = body;

        if (!hospitalId) {
            return NextResponse.json({ error: 'Hospital ID is required' }, { status: 400 });
        }

        const hospital = await prisma.hospital.findUnique({
            where: { id: hospitalId },
            include: {
                hospitalMembers: {
                    include: {
                        user: true,
                    },
                },
                performanceMetrics: true,
            },
        });

        if (!hospital) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const caseWithAssignments = await prisma.case.findUnique({
            where: { id: caseId },
            select: { id: true, treatmentType: true, status: true },
        });

        if (!caseWithAssignments) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        const assignment = await prisma.caseHospitalAssignment.create({
            data: {
                caseId,
                hospitalId,
                instructions,
                dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 24 * 60 * 60 * 1000), // Default 24h SLA
                createdById: session.user.id,
            },
            include: {
                hospital: true,
                createdBy: {
                    select: { id: true, name: true, email: true },
                },
            },
        });

        // Auto-transition from PENDING_REVIEW to NEW once routed
        if (caseRecord.status === 'PENDING_REVIEW') {
            await prisma.case.update({
                where: { id: caseId },
                data: { status: 'NEW' }
            });

            await logCaseHistory(
                caseId,
                'STATUS_CHANGE',
                'Status moved from Pending Review to New (Routed)',
                session.user.email || session.user.id
            );
        }

        // Update performance metrics after assignment (async, don't wait)
        calculateHospitalPerformance(hospitalId, '30d').catch(err => 
            console.error('Error updating hospital performance:', err)
        );

        await logCaseHistory(
            caseId,
            'HOSPITAL_ASSIGNED',
            `Assigned to ${hospital.name}${assignment.dueDate ? ` (Due ${new Date(assignment.dueDate).toLocaleDateString()})` : ''}${hospital.performanceMetrics ? ` [Performance Score: ${hospital.performanceMetrics.overallPerformanceScore.toFixed(1)}]` : ''}`,
            session.user.email || session.user.id
        );

        await Promise.all(
            hospital.hospitalMembers.map(async (member) => {
                if (member.user.role !== 'HOSPITAL') {
                    await prisma.user.update({
                        where: { id: member.userId },
                        data: { role: 'HOSPITAL' },
                    });
                }

                // Create in-app notification
                try {
                    await createNotification({
                        userId: member.userId,
                        type: 'CASE',
                        title: 'New Case Assignment',
                        message: `Your hospital has been assigned a new case: ${caseRecord.treatmentType || caseRecord.id}${assignment.dueDate ? ` (Due ${new Date(assignment.dueDate).toLocaleDateString()})` : ''}`,
                        link: `/hospital/cases/${caseRecord.id}`,
                        metadata: {
                            caseId: caseRecord.id,
                            hospitalId: hospital.id,
                            assignmentId: assignment.id,
                            treatmentType: caseRecord.treatmentType,
                            dueDate: assignment.dueDate,
                        },
                    });
                } catch (notificationError) {
                    console.error('Error creating notification:', notificationError);
                    // Fallback to direct email if notification service fails
                    if (member.user.email) {
                        await sendEmail(
                            member.user.email,
                            `New case assignment: ${caseRecord.treatmentType || caseRecord.id}`,
                            `
                                <h2>New Case Assignment</h2>
                                <p>Your hospital has been assigned a new case.</p>
                                <p><strong>Case ID:</strong> ${caseRecord.id}</p>
                                <p><strong>Treatment:</strong> ${caseRecord.treatmentType || 'Not specified'}</p>
                                ${instructions
                                ? `<p><strong>Instructions:</strong> ${instructions}</p>`
                                : ''
                            }
                                ${assignment.dueDate
                                ? `<p><strong>Due Date:</strong> ${new Date(assignment.dueDate).toLocaleDateString()}</p>`
                                : ''
                            }
                                <p>Please log in to the hospital portal to respond.</p>
                            `
                        );
                    }
                }
            })
        );

        return NextResponse.json({ assignment });
    } catch (error) {
        console.error('Error assigning hospital:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

