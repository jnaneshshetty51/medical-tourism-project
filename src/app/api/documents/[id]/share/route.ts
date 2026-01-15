import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { v4 as uuidv4 } from 'uuid';

export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id: documentId } = await params;
        const { expiresInHours = 24 } = await req.json();

        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + expiresInHours);

        const token = uuidv4();

        const document = await prisma.document.update({
            where: { id: documentId },
            data: {
                shareToken: token,
                shareExpires: expiresAt,
            },
        });

        return NextResponse.json({
            token,
            expiresAt,
            link: `${process.env.NEXT_PUBLIC_APP_URL}/documents/shared/${token}`
        });
    } catch (error) {
        console.error('Share Error:', error);
        return NextResponse.json({ error: 'Share failed' }, { status: 500 });
    }
}
