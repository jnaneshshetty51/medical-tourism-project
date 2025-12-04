import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;
        const body = await request.json();
        const { name, url, type, size, category = 'MEDICAL_REPORT' } = body;

        if (!name || !url || !type) {
            return NextResponse.json({ error: 'Missing required file metadata' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                patient: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                assignedTo: {
                    select: {
                        id: true,
                        email: true,
                        name: true,
                    },
                },
            },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseRecord.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const document = await prisma.document.create({
            data: {
                caseId,
                name,
                url,
                type,
                size,
                category,
                uploadedBy: session.user.id,
                visibleToPatient: true, // Patient uploads are always visible to themselves
                visibleToAdmin: true, // Admin can see all documents
                scope: 'PATIENT_UPLOAD', // Mark as patient-uploaded document
            },
        });

        // Keep legacy JSON documents field in sync for backwards compatibility
        const docEntry = {
            id: document.id,
            name,
            url,
            type,
            category,
            size,
            uploadedBy: session.user.id,
            uploadedAt: document.createdAt,
        };
        let legacyDocs: any[] = [];
        if (caseRecord.documents) {
            try {
                const parsed = JSON.parse(caseRecord.documents);
                if (Array.isArray(parsed)) {
                    legacyDocs = parsed;
                }
            } catch {
                legacyDocs = [];
            }
        }
        legacyDocs.push(docEntry);
        await prisma.case.update({
            where: { id: caseId },
            data: {
                documents: JSON.stringify(legacyDocs),
            },
        });

        await prisma.caseHistory.create({
            data: {
                caseId,
                action: 'DOCUMENT_UPLOADED',
                details: `${session.user.name || 'Patient'} uploaded ${name}`,
                performedBy: session.user.id,
            },
        });

        // Notify assigned staff if available
        if (caseRecord.assignedTo?.email) {
            try {
                await sendEmail(
                    caseRecord.assignedTo.email,
                    `New document uploaded for case ${caseId.slice(0, 8)}`,
                    `
                        <p>Hello ${caseRecord.assignedTo.name || 'Team'},</p>
                        <p>${caseRecord.patient.user?.name || 'Patient'} just uploaded <strong>${name}</strong> to their case (${caseRecord.treatmentType || 'Treatment'}).</p>
                        <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/cases/${caseId}">Review the document in the admin console.</a></p>
                        <p>— AstraVeda Global Care Care Platform</p>
                    `
                );
            } catch (emailError) {
                console.error('Failed to send document upload email:', emailError);
            }
        }

        return NextResponse.json({ document });
    } catch (error) {
        console.error('Error saving document:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

