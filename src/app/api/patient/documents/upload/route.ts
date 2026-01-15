import { NextResponse } from 'next/server';
import { Buffer } from 'buffer';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { generateFileName, uploadFile, validateFileSize, validateFileType } from '@medical-tourism-project/shared-utilities';
import { logCaseHistory } from '@/lib/notifications';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const formData = await request.formData();
        const caseId = formData.get('caseId')?.toString();
        const category = formData.get('category')?.toString() || 'GENERAL';
        const file = formData.get('file');

        if (!caseId || !file || !(file instanceof File)) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findFirst({
            where: { id: caseId, patientId: session.user.id },
            select: { id: true, patientId: true },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        if (!validateFileSize(buffer.length, MAX_FILE_SIZE)) {
            return NextResponse.json({ error: 'File is too large. Max 10MB allowed.' }, { status: 400 });
        }

        if (!validateFileType(file.type, ALLOWED_TYPES)) {
            return NextResponse.json({ error: 'Invalid file type. Only PDF, JPG, PNG allowed.' }, { status: 400 });
        }

        const storedFileName = generateFileName(file.name);
        const uploaded = await uploadFile('documents', storedFileName, buffer, file.type);

        const versioningCategories = ['TREATMENT_PLAN', 'MEDICAL_REPORT', 'PASSPORT', 'VISA'];

        const existingDocs = await prisma.document.findMany({
            where: {
                caseId,
                isLatest: true,
                OR: [
                    { name: file.name },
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
                        { name: file.name },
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
                name: file.name,
                url: uploaded.url,
                type: file.type,
                size: buffer.length,
                category,
                version,
                isLatest: true,
                uploadedBy: session.user.email ?? session.user.id,
            },
        });

        await logCaseHistory(
            caseId,
            'DOCUMENT_UPLOADED',
            `Patient uploaded document ${file.name}`,
            session.user.email || session.user.id
        );

        return NextResponse.json({ document });
    } catch (error) {
        console.error('Patient document upload failed:', error);
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }
}

