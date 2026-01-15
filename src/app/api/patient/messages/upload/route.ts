import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { uploadFile } from '@medical-tourism-project/shared-utilities';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const formData = await req.formData();
        const caseId = formData.get('caseId') as string;
        const file = formData.get('file') as File;

        if (!caseId || !file) {
            return NextResponse.json({ error: 'Case ID and file are required' }, { status: 400 });
        }

        // Verify access
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            select: { patientId: true, assignedToId: true },
        });

        if (!caseRecord || (caseRecord.patientId !== session.user.id && caseRecord.assignedToId !== session.user.id)) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Upload file
        const fileBuffer = Buffer.from(await file.arrayBuffer());
        const uniqueFileName = `${uuidv4()}-${file.name}`;
        const { url } = await uploadFile('documents', uniqueFileName, fileBuffer, file.type);

        const attachment = {
            name: file.name,
            url: url,
            type: file.type,
            size: file.size,
        };

        return NextResponse.json({ attachment });
    } catch (error) {
        console.error('Error uploading file:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

