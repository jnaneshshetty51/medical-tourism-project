import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { logCaseHistory } from '@/lib/notifications';

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { caseId, name, url, type, size, category } = body;

        if (!caseId || !url) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Check permissions (Admin or Assigned Staff)
        // For now, allowing any authenticated user to upload if they have access to the case
        // Ideally check if user is assigned to case or is admin

        // Versioning Logic
        const existingDocs = await prisma.document.findMany({
            where: { caseId, name, isLatest: true },
        });

        if (existingDocs.length > 0) {
            // Mark old as not latest
            await prisma.document.updateMany({
                where: { caseId, name },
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
                uploadedBy: session.user?.email,
            },
        });

        await logCaseHistory(
            caseId,
            'DOCUMENT_UPLOADED',
            `Uploaded document: ${name} (v${version})`,
            session.user?.email || 'SYSTEM'
        );

        return NextResponse.json(document);
    } catch (error) {
        console.error('Upload Error:', error);
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }
}
