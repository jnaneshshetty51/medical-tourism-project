import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        // Find the "seed" document to get its name, category, and caseId
        const seedDoc = await prisma.document.findUnique({
            where: { id },
            select: { name: true, category: true, caseId: true }
        });

        if (!seedDoc) {
            return NextResponse.json({ error: 'Document not found' }, { status: 404 });
        }

        const versioningCategories = ['TREATMENT_PLAN', 'MEDICAL_REPORT', 'PASSPORT', 'VISA'];
        const isVersioningCategory = seedDoc.category && versioningCategories.includes(seedDoc.category);

        // Find all versions
        const history = await prisma.document.findMany({
            where: {
                caseId: seedDoc.caseId,
                OR: [
                    { name: seedDoc.name },
                    isVersioningCategory ? { category: seedDoc.category } : {}
                ].filter(Boolean) as any
            },
            orderBy: { version: 'desc' },
            select: {
                id: true,
                name: true,
                url: true,
                version: true,
                isLatest: true,
                category: true,
                uploadedBy: true,
                createdAt: true,
                size: true,
                type: true
            }
        });

        return NextResponse.json({ history });
    } catch (error: any) {
        console.error('Error fetching document history:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
