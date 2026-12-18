'use server';

import { prisma } from '@medical-tourism-project/shared-utilities';
import { uploadFile, generateFileName } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from '@/lib/email';
import { shouldFlagAsDuplicate } from '@/lib/duplicate-detection';
import { applyComplianceRulesToCase, getCountryCodeFromCity } from '@/lib/compliance-engine';
import { validateCaseSubmission, type CaseSubmissionData } from '@/lib/case-validation';

export async function submitEnquiry(formData: FormData) {
    const rawData: CaseSubmissionData = {
        fullName: formData.get('fullName') as string,
        email: formData.get('email') as string,
        whatsapp: formData.get('whatsapp') as string,
        age: formData.get('age') as string,
        gender: formData.get('gender') as string,
        country: formData.get('country') as string,
        city: formData.get('city') as string,

        treatmentType: formData.get('treatmentType') as string,
        preferredDestination: formData.get('preferredDestination') as string,
        travelTiming: formData.get('travelTiming') as string,
        packageType: formData.get('packageType') as string,

        diagnosis: formData.get('diagnosis') as string,
        duration: formData.get('duration') as string,
        existingConditions: formData.get('existingConditions') as string,
        medications: formData.get('medications') as string,
        allergies: formData.get('allergies') as string,
    };

    // Validate mandatory fields before processing
    const validation = validateCaseSubmission(rawData);
    if (!validation.valid) {
        return {
            success: false,
            error: 'Validation failed',
            validationErrors: validation.errors,
        };
    }

    const history = rawData.existingConditions?.trim();
    let conditions: string[] = history ? [history] : [];
    if (history?.startsWith('[')) {
        try {
            const parsed = JSON.parse(history);
            if (Array.isArray(parsed) && parsed.every(item => typeof item === 'string')) conditions = parsed;
        } catch { /* Free-text history may include brackets. */ }
    }

    try {
        // Check if user exists
        let user = await prisma.user.findUnique({
            where: { email: rawData.email },
        });

        const isNewUser = !user;

        if (!user) {
            user = await prisma.user.create({
                data: {
                    email: rawData.email,
                    name: rawData.fullName,
                    role: 'PATIENT',
                    phone: rawData.whatsapp,
                    country: rawData.country,
                    city: rawData.city,
                },
            });
        }

        // Check if patient profile exists
        let patient = await prisma.patient.findUnique({
            where: { userId: user.id },
        });

        if (!patient) {
            patient = await prisma.patient.create({
                data: {
                    userId: user.id,
                    age: parseInt(rawData.age || '0') || 0,
                    gender: rawData.gender,
                    country: rawData.country,
                    city: rawData.city,
                    phone: rawData.whatsapp,
                    medicalHistory: JSON.stringify({
                        existingConditions: conditions,
                        medications: rawData.medications || '',
                        allergies: rawData.allergies || '',
                    }),
                },
            });
        } else {
            // Update patient profile if it exists
            await prisma.patient.update({
                where: { id: patient.id },
                data: {
                    age: parseInt(rawData.age || '0') || patient.age,
                    gender: rawData.gender || patient.gender,
                    country: rawData.country || patient.country,
                    city: rawData.city || patient.city,
                    phone: rawData.whatsapp || patient.phone,
                    medicalHistory: JSON.stringify({
                        existingConditions: conditions,
                        medications: rawData.medications || '',
                        allergies: rawData.allergies || '',
                    }),
                },
            });
        }

        // Check for duplicate cases before creating
        const duplicateCheck = await shouldFlagAsDuplicate(
            {
                patientId: user.id,
                treatmentType: rawData.treatmentType,
                destinationCity: rawData.preferredDestination,
                medicalInfo: JSON.stringify({
                    diagnosis: rawData.diagnosis,
                    duration: rawData.duration,
                    travelTiming: rawData.travelTiming,
                    packageType: rawData.packageType,
                }),
            },
            70 // threshold for auto-flagging
        );

        // Create Case first (needed for document references)
        const newCase = await prisma.case.create({
            data: {
                patientId: user.id,
                status: 'PENDING_REVIEW',
                treatmentType: rawData.treatmentType,
                destinationCity: rawData.preferredDestination,
                source: 'Website',
                medicalInfo: JSON.stringify({
                    diagnosis: rawData.diagnosis,
                    duration: rawData.duration,
                    travelTiming: rawData.travelTiming,
                    packageType: rawData.packageType,
                }),
                // Flag as duplicate if detected
                isDuplicate: duplicateCheck.isDuplicate,
                originalCaseId: duplicateCheck.originalCaseId || null,
                duplicateScore: duplicateCheck.score || null,
                duplicateReason: duplicateCheck.reason || null,
            },
        });

        // If duplicate detected, add a note to the original case
        if (duplicateCheck.isDuplicate && duplicateCheck.originalCaseId) {
            try {
                const originalCase = await prisma.case.findUnique({
                    where: { id: duplicateCheck.originalCaseId },
                });

                if (originalCase) {
                    const duplicateNote = `[AUTO-DETECTED DUPLICATE] Similar case ${newCase.id} was created on ${new Date().toISOString()}. Similarity score: ${duplicateCheck.score}%. Reasons: ${duplicateCheck.reason}`;
                    const updatedNotes = originalCase.internalNotes
                        ? `${originalCase.internalNotes}\n\n${duplicateNote}`
                        : duplicateNote;

                    await prisma.case.update({
                        where: { id: duplicateCheck.originalCaseId },
                        data: {
                            internalNotes: updatedNotes,
                        },
                    });

                    // Create history entry
                    await prisma.caseHistory.create({
                        data: {
                            caseId: duplicateCheck.originalCaseId,
                            action: 'DUPLICATE_DETECTED',
                            details: `Potential duplicate case ${newCase.id} detected automatically`,
                            performedBy: 'system',
                        },
                    });
                }
            } catch (error) {
                // Log error but don't fail case creation
                console.error('Error updating original case with duplicate info:', error);
            }
        }

        // Apply country-specific compliance rules automatically
        try {
            const countryCode = getCountryCodeFromCity(rawData.preferredDestination || '');
            if (countryCode) {
                const complianceResult = await applyComplianceRulesToCase(
                    newCase.id,
                    countryCode,
                    rawData.treatmentType
                );

                if (complianceResult.success) {
                    // Create history entry for compliance application
                    await prisma.caseHistory.create({
                        data: {
                            caseId: newCase.id,
                            action: 'COMPLIANCE_RULES_APPLIED',
                            details: `Country-specific compliance rules applied for ${countryCode}`,
                            performedBy: 'system',
                        },
                    });
                }
            }
        } catch (error) {
            // Log error but don't fail case creation
            console.error('Error applying compliance rules:', error);
        }

        // Handle file uploads
        const files = formData.getAll('files') as File[];
        const uploadedDocuments: Array<{ name: string; url: string; type: string }> = [];

        for (const file of files) {
            try {
                const arrayBuffer = await file.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);
                const fileName = generateFileName(file.name);

                const uploadResult = await uploadFile(
                    'documents',
                    fileName,
                    buffer,
                    file.type,
                    {
                        'original-name': file.name,
                        'uploaded-by': user.id,
                    }
                );

                uploadedDocuments.push({
                    name: file.name,
                    url: uploadResult.url,
                    type: file.type,
                });

                // Create Document record in database
                await prisma.document.create({
                    data: {
                        caseId: newCase.id,
                        name: file.name,
                        url: uploadResult.url,
                        type: file.type,
                        size: file.size,
                        category: 'MEDICAL_REPORT',
                        uploadedBy: user.id,
                    },
                });
            } catch (error) {
                console.error(`Error uploading file ${file.name}:`, error);
                // Continue with other files even if one fails
            }
        }

        // Update case with documents JSON if any were uploaded
        if (uploadedDocuments.length > 0) {
            await prisma.case.update({
                where: { id: newCase.id },
                data: {
                    documents: JSON.stringify(uploadedDocuments),
                },
            });
        }

        // Send welcome email to patient
        try {
            const welcomeEmailHtml = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #0284C7, #0EA5E9); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                        .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Welcome to AstraVeda Global Care!</h1>
                        </div>
                        <div class="content">
                            <p>Dear ${rawData.fullName},</p>
                            <p>Thank you for submitting your treatment plan request. We've received your information and our medical team is already reviewing your case.</p>
                            <p><strong>What happens next?</strong></p>
                            <ul>
                                <li>Our medical team will review your case details and medical reports</li>
                                <li>We'll prepare a personalized treatment plan with cost estimates</li>
                                <li>You'll receive an email within 24-48 hours with your treatment options</li>
                            </ul>
                            <p><strong>Your Case Details:</strong></p>
                            <ul>
                                <li>Treatment: ${rawData.treatmentType}</li>
                                <li>Destination: ${rawData.preferredDestination || 'To be recommended'}</li>
                                <li>Case ID: ${newCase.id.slice(0, 8)}</li>
                            </ul>
                            <p>You can track your case status by logging into your patient portal.</p>
                            <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/login" class="button">Access Patient Portal</a>
                            <p>If you have any questions, feel free to reach out to us via WhatsApp or email.</p>
                            <p>Best regards,<br>The AstraVeda Global Care Team</p>
                        </div>
                        <div class="footer">
                            <p>This is an automated email. Please do not reply directly to this message.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            await sendEmail(
                rawData.email || '',
                'Welcome to AstraVeda Global Care - Your Treatment Plan Request Received',
                welcomeEmailHtml
            );
        } catch (emailError) {
            console.error('Error sending welcome email:', emailError);
            // Don't fail the request if email fails
        }

        // Send notification email to admins
        try {
            const admins = await prisma.user.findMany({
                where: {
                    role: {
                        in: ['SUPER_ADMIN', 'STAFF'],
                    },
                },
                select: {
                    email: true,
                    name: true,
                },
            });

            const adminEmailHtml = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #ef4444; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                        .info-box { background: white; padding: 15px; border-left: 4px solid #0284C7; margin: 15px 0; }
                        .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h2>🔔 New Case Submitted</h2>
                        </div>
                        <div class="content">
                            <p>A new treatment plan request has been submitted and requires review.</p>
                            <div class="info-box">
                                <p><strong>Patient:</strong> ${rawData.fullName}</p>
                                <p><strong>Email:</strong> ${rawData.email}</p>
                                <p><strong>Phone:</strong> ${rawData.whatsapp}</p>
                                <p><strong>Treatment:</strong> ${rawData.treatmentType}</p>
                                <p><strong>Destination:</strong> ${rawData.preferredDestination || 'Not specified'}</p>
                                <p><strong>Case ID:</strong> ${newCase.id}</p>
                                <p><strong>Documents:</strong> ${uploadedDocuments.length} file(s) uploaded</p>
                            </div>
                            <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/cases/${newCase.id}" class="button">View Case Details</a>
                        </div>
                    </div>
                </body>
                </html>
            `;

            // Send to all admins
            for (const admin of admins) {
                if (admin.email) {
                    try {
                        await sendEmail(
                            admin.email,
                            `New Case: ${rawData.treatmentType} - ${rawData.fullName}`,
                            adminEmailHtml
                        );
                    } catch (error) {
                        console.error(`Error sending email to admin ${admin.email}:`, error);
                    }
                }
            }
        } catch (adminEmailError) {
            console.error('Error sending admin notification emails:', adminEmailError);
            // Don't fail the request if admin emails fail
        }

        return { success: true, caseId: newCase.id };
    } catch (error) {
        console.error('Error submitting enquiry:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to submit enquiry',
        };
    }
}
