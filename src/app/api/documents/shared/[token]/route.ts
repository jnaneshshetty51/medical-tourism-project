import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ token: string }> }
) {
    try {
        const { token } = await params;

        const document = await prisma.document.findUnique({
            where: { shareToken: token },
            include: { case: { select: { patient: { select: { name: true } } } } }
        });

        if (!document) {
            return NextResponse.json({ error: 'Document not found' }, { status: 404 });
        }

        if (document.shareExpires && new Date() > document.shareExpires) {
            return NextResponse.json({ error: 'Link expired' }, { status: 410 });
        }

        return NextResponse.json({
            name: document.name,
            url: document.url,
            type: document.type,
            size: document.size,
            patientName: document.case.patient?.name
        });
    } catch (error) {
        console.error('Public Access Error:', error);
        return NextResponse.json({ error: 'Access failed' }, { status: 500 });
    }
}
