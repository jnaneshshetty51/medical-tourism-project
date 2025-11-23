import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search') || '';
        const caseId = searchParams.get('caseId') || '';

        // Fetch all cases to get their documents
        const cases = await prisma.case.findMany({
            where: caseId ? { id: caseId } : undefined,
            include: {
                patient: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
        });

        // Parse documents from all cases
        const allDocuments: Array<{
            id: string;
            name: string;
            url: string;
            type: string;
            caseId: string;
            caseNumber: string;
            patientName: string;
            uploadedBy?: string;
            visibleToPatient: boolean;
            uploadedAt: string;
        }> = [];

        cases.forEach((c) => {
            if (c.documents) {
                try {
                    const docs = JSON.parse(c.documents);
                    if (Array.isArray(docs)) {
                        docs.forEach((doc: any) => {
                            allDocuments.push({
                                id: doc.id || `${c.id}-${doc.name || Math.random()}`,
                                name: doc.name || 'Untitled Document',
                                url: doc.url || '',
                                type: doc.type || 'unknown',
                                caseId: c.id,
                                caseNumber: c.id.slice(0, 8),
                                patientName: c.patient?.name || 'Unknown',
                                uploadedBy: doc.uploadedBy,
                                visibleToPatient: doc.visibleToPatient !== false,
                                uploadedAt: doc.uploadedAt || c.updatedAt.toISOString(),
                            });
                        });
                    }
                } catch (e) {
                    // Invalid JSON, skip
                }
            }
        });

        // Filter by search
        let filteredDocuments = allDocuments;
        if (search) {
            filteredDocuments = allDocuments.filter(
                (doc) =>
                    doc.name.toLowerCase().includes(search.toLowerCase()) ||
                    doc.patientName.toLowerCase().includes(search.toLowerCase()) ||
                    doc.caseNumber.toLowerCase().includes(search.toLowerCase())
            );
        }

        // Sort by upload date (newest first)
        filteredDocuments.sort(
            (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
        );

        return NextResponse.json({ documents: filteredDocuments });
    } catch (error) {
        console.error('Error fetching documents:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

