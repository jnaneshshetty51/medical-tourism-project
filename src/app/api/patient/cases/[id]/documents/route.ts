import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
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
                    select: {
                        id: true,
                        name: true,
                        email: true,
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

        // Versioning Logic
        const versioningCategories = ['TREATMENT_PLAN', 'MEDICAL_REPORT', 'PASSPORT', 'VISA'];
        const existingDocs = await prisma.document.findMany({
            where: {
                caseId,
                isLatest: true,
                OR: [
                    { name: name },
                    {
                        AND: [
                            { category: category },
                            { category: { in: versioningCategories } }
                        ]
                    }
                ]
            },
            orderBy: { version: 'desc' }
        });

        if (existingDocs.length > 0) {
            await prisma.document.updateMany({
                where: {
                    caseId,
                    OR: [
                        { name: name },
                        {
                            AND: [
                                { category: category },
                                { category: { in: versioningCategories } }
                            ]
                        }
                    ]
                },
                data: { isLatest: false },
            });
        }

        const version = existingDocs.length > 0 ? existingDocs[0].version + 1 : 1;

        const document = await prisma.document.create({
            data: {
                caseId,
                name,
                url,
                type,
                size,
                category,
                version,
                isLatest: true,
                uploadedBy: session.user.id,
                visibleToPatient: true,
                visibleToAdmin: true,
                scope: 'PATIENT_UPLOAD',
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
                        <p>${caseRecord.patient?.name || 'Patient'} just uploaded <strong>${name}</strong> to their case (${caseRecord.treatmentType || 'Treatment'}).</p>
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

