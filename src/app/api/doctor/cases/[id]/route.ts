import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { logCaseHistory } from '@/lib/notifications';
import { getUnifiedTimeline } from '@/lib/timeline-utils';
import { buildDefaultCarePlan } from '@/lib/carePlan';
import { maskEmail, maskPhone, shouldRevealContactInfo } from '@/lib/privacy';
import { sanitizeCaseForDoctor } from '@/lib/doctor-data-filter';
import { logAudit } from '@/lib/audit';
import { getPresignedUrl } from '@medical-tourism-project/shared-utilities';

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
        if (!isDoctorRole(session?.user?.role as Role)) {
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
                                dateOfBirth: true, // For age calculation
                                gender: true,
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
                        journeyMilestones: {
                            orderBy: { displayOrder: 'asc' },
                        },
                    },
                },
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Access denied or assignment not found' }, { status: 403 });
        }

        // Audit Case Access
        await logAudit(session.user.id, 'CASE_ACCESS', 'Case', caseId, {
            doctorName: doctor.name,
            hospitalId: doctor.hospitalId
        });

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
                instructions: true,
                // Explicitly exclude: quote, pricing, commercial data
            },
        });

        const shouldReveal = shouldRevealContactInfo(assignment.case.status, isConsultationPaid);

        // Calculate patient age from date of birth
        let patientAge: number | undefined;
        if (assignment.case.patient.dateOfBirth) {
            const birthDate = new Date(assignment.case.patient.dateOfBirth);
            const today = new Date();
            patientAge = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                patientAge--;
            }
        }

        // Generate anonymized patient ID
        const patientId = assignment.case.patientId || assignment.case.id;
        const anonymizedId = patientId.slice(-6).toUpperCase();

        // Calculate SLA deadline if applicable
        let slaDeadline: string | undefined;
        if (assignment.case.status === 'PENDING_OPINION' || assignment.case.status === 'REVIEW') {
            const deadline = new Date(assignment.assignedAt);
            deadline.setHours(deadline.getHours() + 48); // 48 hour SLA
            slaDeadline = deadline.toISOString();
        }

        // Generate signed URLs for all documents (HIPAA-grade security)
        // Set expiry to 15 minutes (900 seconds)
        const filesWithSignedUrls = await Promise.all(
            (assignment.case.files || []).map(async (file) => {
                try {
                    // Extract fileName from URL if possible, or use the file.url if it's already the key
                    // In our current setup, file.url often points to the S3 URL, but we need the Key
                    const fileName = file.url.split('/').pop() || file.name;
                    const signedUrl = await getPresignedUrl({
                        bucket: 'documents',
                        fileName: fileName,
                        expirySeconds: 900 // 15 minutes
                    });
                    return { ...file, url: signedUrl };
                } catch (err) {
                    console.error(`Failed to sign URL for file ${file.id}:`, err);
                    return file;
                }
            })
        );

        // Build case data with only clinical information
        const caseData = {
            ...assignment.case,
            files: filesWithSignedUrls,
            patient: {
                ...assignment.case.patient,
                email: shouldReveal ? assignment.case.patient.email : maskEmail(assignment.case.patient.email),
                phone: shouldReveal ? assignment.case.patient.phone : maskPhone(assignment.case.patient.phone),
                age: patientAge,
                gender: assignment.case.patient.gender,
                anonymizedId,
                // Remove dateOfBirth from response
                dateOfBirth: undefined,
            },
            // Extract medical info from medicalInfo JSON field if available
            chiefComplaint: (assignment.case.medicalInfo as any)?.chiefComplaint || (assignment.case.medicalInfo as any)?.symptoms || undefined,
            medicalHistory: (assignment.case.medicalInfo as any)?.medicalHistory || (assignment.case.medicalInfo as any)?.pastMedicalHistory || undefined,
            requestedProcedure: assignment.case.treatmentType, // Using treatmentType as requested procedure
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
            moderationNotes: hospitalAssignment?.instructions || null,
            slaDeadline,
            carePlan: buildDefaultCarePlan(assignment.case as any),
            journeyMilestones: assignment.case.journeyMilestones || [],
            unifiedTimeline: getUnifiedTimeline(assignment.case, 'DOCTOR'),
        };

        // Sanitize to ensure no commercial data leaks through
        const sanitizedCase = sanitizeCaseForDoctor(caseData, isConsultationPaid);

        return NextResponse.json(
            { case: sanitizedCase },
            {
                headers: {
                    'HIPAA-Compliance': 'enabled',
                    'X-Content-Type-Options': 'nosniff',
                    'Cache-Control': 'no-store, max-age=0'
                }
            }
        );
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
        if (!isDoctorRole(session?.user?.role as Role)) {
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
        const {
            medicalOpinion,
            treatmentPlan,
            alternativeTreatments,
            hospitalStay,
            recoveryTimeline,
            risksComplications,
            preOpRequirements,
            remarksToCareTeam,
            supportingDocuments,
            clarificationNote,
            followUpRecommendations,
            followUpTimeline,
            postOpNotes,
        } = body;

        // Communication Policy Validation Helper
        const validateCommunicationPolicies = (text: string) => {
            if (!text) return { valid: true };
            const urlPattern = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.(com|net|org|edu|gov|io|co|me|info|biz|icu|xyz|online|shop|site|biz|club|tech|app)\b)/gi;
            if (urlPattern.test(text)) return { valid: false, reason: 'External links are not allowed.' };
            const phonePattern = /(\+?\d[\d\s\-\(\).+]{8,}\d)/g;
            const contactKeywords = /(phone|whatsapp|contact|call|tele|mobile|number|reachable|reach|msg|text)\s*[:\-\s]*\d+/gi;
            if (phonePattern.test(text) || contactKeywords.test(text)) return { valid: false, reason: 'Sharing contact numbers or WhatsApp is not allowed.' };
            const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
            if (emailPattern.test(text)) return { valid: false, reason: 'Sharing email addresses is not allowed.' };
            const priceKeywords = /(price|cost|amount|budget|fee|charge|dollar|usd|payment|pay|billing|invoice|quote|total|discount|save|money|cash)\b/gi;
            const currencyPattern = /([$£€¥₹]\s*\d+)/g;
            if (priceKeywords.test(text) || currencyPattern.test(text)) return { valid: false, reason: 'Discussions related to pricing, costs, or payments are not allowed.' };
            return { valid: true };
        };

        const fieldsToValidate = [
            { name: 'Medical Opinion', value: medicalOpinion },
            { name: 'Treatment Plan', value: treatmentPlan },
            { name: 'Alternative Treatments', value: alternativeTreatments },
            { name: 'Pre-Op Requirements', value: preOpRequirements },
            { name: 'Risks & Complications', value: risksComplications },
            { name: 'Remarks to Care Team', value: remarksToCareTeam },
            { name: 'Clarification Note', value: clarificationNote },
            { name: 'Follow-Up Recommendations', value: followUpRecommendations },
            { name: 'Post-Op Notes', value: postOpNotes },
        ];

        for (const field of fieldsToValidate) {
            if (field.value) {
                const validation = validateCommunicationPolicies(field.value);
                if (!validation.valid) {
                    return NextResponse.json({
                        error: `Communication Policy Violation: ${validation.reason} detected in ${field.name}.`
                    }, { status: 400 });
                }
            }
        }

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
            include: { case: true }
        });

        if (!assignment || !assignment.case) {
            return NextResponse.json({ error: 'Access denied or assignment not found' }, { status: 403 });
        }

        // Status-based locking: Only allow specific fields if the case is in individual treatment phase
        const isInTreatment = assignment.case.status === 'IN_PROGRESS' || assignment.case.status === 'COMPLETED';
        const isClosed = assignment.case.status === 'CLOSED';

        if (isClosed) {
            return NextResponse.json({ error: 'Case is closed and cannot be modified' }, { status: 403 });
        }

        if (isInTreatment) {
            // If in treatment, only allow follow-up and post-op updates
            const isFollowUpUpdate = !!(followUpRecommendations || followUpTimeline || postOpNotes);
            const isOpinionUpdate = !!(medicalOpinion || treatmentPlan || alternativeTreatments || hospitalStay || recoveryTimeline || risksComplications || preOpRequirements);

            if (isOpinionUpdate && !isFollowUpUpdate) {
                return NextResponse.json({
                    error: 'Medical opinion is locked during treatment. Only follow-up recommendations and post-op notes can be added.'
                }, { status: 403 });
            }
        }

        // Update the Hospital Assignment with the doctor's input
        const hospitalAssignment = await prisma.caseHospitalAssignment.findFirst({
            where: { caseId, hospitalId: doctor.hospitalId },
        });

        if (!hospitalAssignment) {
            return NextResponse.json({ error: 'Hospital assignment not found' }, { status: 404 });
        }

        // Reinforce Opinion Immutability
        // If already submitted/approved, block updates unless it's a follow-up during treatment
        const isLocked = hospitalAssignment.status === 'SUBMITTED' || hospitalAssignment.status === 'APPROVED';
        if (isLocked && !isInTreatment) {
            return NextResponse.json({
                error: 'Medical opinion is locked after submission. Please contact support for revisions.'
            }, { status: 403 });
        }

        // Upsert MedicalOpinion record for structured data
        const medicalOpinionRecord = await prisma.medicalOpinion.upsert({
            where: {
                // We'll use a specific condition or just create a new one for this doctor/case
                // For simplicity, we'll find existing by doctor and case
                id: (await prisma.medicalOpinion.findFirst({
                    where: { caseId, doctorId: doctor.id }
                }))?.id || 'new-opinion'
            },
            create: {
                caseId,
                doctorId: doctor.id,
                hospitalId: doctor.hospitalId,
                providedBy: doctor.name || 'Doctor',
                clinicalAssessment: clarificationNote ? `${medicalOpinion}\n\n[Clarification]: ${clarificationNote}` : (medicalOpinion || ''),
                treatmentRecommendation: medicalOpinion,
                treatmentPlan,
                alternatives: alternativeTreatments,
                estimatedDuration: hospitalStay ? `${hospitalStay.value} ${hospitalStay.unit}` : undefined,
                recoveryTime: recoveryTimeline ? `${recoveryTimeline.value} ${recoveryTimeline.unit}` : undefined,
                risksAndBenefits: risksComplications,
                preTreatmentRequirements: preOpRequirements,
                followUpRecommendations,
                followUpTimeline,
                postOpNotes,
                status: 'SUBMITTED',
                supportingDocuments: supportingDocuments ? JSON.stringify(supportingDocuments) : undefined,
            },
            update: {
                clinicalAssessment: clarificationNote ? `${medicalOpinion}\n\n[Clarification]: ${clarificationNote}` : medicalOpinion,
                treatmentRecommendation: medicalOpinion,
                treatmentPlan,
                alternatives: alternativeTreatments,
                estimatedDuration: hospitalStay ? `${hospitalStay.value} ${hospitalStay.unit}` : undefined,
                recoveryTime: recoveryTimeline ? `${recoveryTimeline.value} ${recoveryTimeline.unit}` : undefined,
                risksAndBenefits: risksComplications,
                preTreatmentRequirements: preOpRequirements,
                followUpRecommendations,
                followUpTimeline,
                postOpNotes,
                status: 'SUBMITTED',
                supportingDocuments: supportingDocuments ? JSON.stringify(supportingDocuments) : undefined,
            },
        });

        const updatedHospitalAssignment = await prisma.caseHospitalAssignment.update({
            where: { id: hospitalAssignment.id },
            data: {
                medicalOpinion,
                treatmentPlan,
                status: isInTreatment ? undefined : 'SUBMITTED', // Set to submitted for Admin moderation
                notes: remarksToCareTeam, // Store internal remarks in notes
            } as any,
        });

        await logCaseHistory(
            caseId,
            'DOCTOR_OPINION_SUBMITTED',
            `Dr. ${doctor.name} submitted a medical opinion and treatment plan`,
            doctor.hospital.name
        );

        // Unified Audit Log for Submission
        await logAudit(session.user.id, 'OPINION_SUBMITTED', 'MedicalOpinion', medicalOpinionRecord.id, {
            caseId,
            doctorId: doctor.id,
            status: medicalOpinionRecord.status
        });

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
