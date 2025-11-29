import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { uploadFile, generateFileName } from '@/lib/storage';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ caseId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId } = await params;

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        // Verify hospital has access to this case
        const assignment = await prisma.caseHospitalAssignment.findFirst({
            where: {
                caseId,
                hospitalId: hospitalUser.hospitalId,
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Case not found or access denied' }, { status: 404 });
        }

        // Get documents visible to hospital
        const documents = await prisma.document.findMany({
            where: {
                caseId,
                visibleToHospital: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ documents });
    } catch (error) {
        console.error('Error fetching hospital documents:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(
    req: Request,
    { params }: { params: Promise<{ caseId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId } = await params;

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        // Verify hospital has access to this case
        const assignment = await prisma.caseHospitalAssignment.findFirst({
            where: {
                caseId,
                hospitalId: hospitalUser.hospitalId,
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Case not found or access denied' }, { status: 404 });
        }

        const formData = await req.formData();
        const file = formData.get('file') as File;
        const category = formData.get('category') as string || 'GENERAL';
        const notes = formData.get('notes') as string || '';

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        // Validate file
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            return NextResponse.json({ error: 'File size exceeds 10MB limit' }, { status: 400 });
        }

        const allowedTypes = [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'image/jpg',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ];

        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json(
                { error: 'Invalid file type. Allowed: PDF, JPG, PNG, DOC, DOCX' },
                { status: 400 }
            );
        }

        // Upload to MinIO
        const buffer = Buffer.from(await file.arrayBuffer());
        const fileName = generateFileName(file.name);
        const { url } = await uploadFile('documents', fileName, buffer, file.type);

        // Create document record
        const document = await prisma.document.create({
            data: {
                caseId,
                name: file.name,
                url,
                category,
                uploadedBy: session.user.id,
                visibleToHospital: true,
                visibleToPatient: true, // Hospital uploads are visible to patients
                notes,
            },
        });

        // Create case history entry
        await prisma.caseHistory.create({
            data: {
                caseId,
                action: 'DOCUMENT_UPLOADED',
                details: `Hospital uploaded document: ${file.name}`,
                performedBy: session.user.id,
            },
        });

        // Send notification to patient
        try {
            const caseRecord = await prisma.case.findUnique({
                where: { id: caseId },
                include: {
                    patient: {
                        select: {
                            user: {
                                select: { id: true },
                            },
                        },
                    },
                },
            });

            if (caseRecord?.patient?.user?.id) {
                const { createNotification } = await import('@/lib/notificationService');
                await createNotification({
                    userId: caseRecord.patient.user.id,
                    type: 'DOCUMENT',
                    title: 'New Document Uploaded',
                    message: `Hospital ${hospitalUser.hospital.name} uploaded a new document: ${file.name}`,
                    link: `/patient/cases/${caseId}`,
                    metadata: {
                        documentId: document.id,
                        caseId,
                        hospitalName: hospitalUser.hospital.name,
                    },
                });
            }
        } catch (notifError) {
            console.error('Error sending notification:', notifError);
        }

        return NextResponse.json({ document }, { status: 201 });
    } catch (error) {
        console.error('Error uploading hospital document:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

