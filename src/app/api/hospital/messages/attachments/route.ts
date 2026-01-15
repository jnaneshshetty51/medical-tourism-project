import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';
import { uploadFile, generateFileName } from '@medical-tourism-project/shared-utilities';

/**
 * POST - Upload file attachment for message
 */
export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const formData = await req.formData();
        const file = formData.get('file') as File;
        const caseId = formData.get('caseId') as string;

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        if (!caseId) {
            return NextResponse.json({ error: 'caseId is required' }, { status: 400 });
        }

        // Verify hospital has access to this case
        const assignment = await prisma.caseHospitalAssignment.findFirst({
            where: {
                caseId,
                hospitalId: hospitalContext.hospitalId,
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Case not found or access denied' }, { status: 404 });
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
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/plain',
        ];

        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json(
                { error: 'Invalid file type. Allowed: PDF, JPG, PNG, DOC, DOCX, XLS, XLSX, TXT' },
                { status: 400 }
            );
        }

        // Upload to AWS S3
        const buffer = Buffer.from(await file.arrayBuffer());
        const fileName = generateFileName(file.name);
        const { url } = await uploadFile('documents', fileName, buffer, file.type);

        // Return attachment info
        const attachment = {
            name: file.name,
            url,
            type: file.type,
            size: file.size,
        };

        return NextResponse.json({ attachment }, { status: 201 });
    } catch (error) {
        console.error('Error uploading message attachment:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

