wimport { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isSuperAdmin, isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

// GET list of documents for a case
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { id: caseId } = await params;
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            select: { documents: true, assignedToId: true }
        });

        if (!caseRecord) return NextResponse.json({ error: 'Case not found' }, { status: 404 });

        let documents: any[] = [];
        if (caseRecord.documents) {
            try {
                documents = JSON.parse(caseRecord.documents);
            } catch (e) {
                console.error('Error parsing documents JSON', e);
                documents = [];
            }
        }

        // Privacy: only SUPER_ADMIN or assigned manager can see all documents
        const isOwner = session.user?.id === caseRecord.assignedToId;
        if (!isSuperAdmin(session) && !isOwner) {
            // filter to only STAFF-visible documents
            documents = documents.filter((d: any) => d.visibility === 'STAFF');
        }

        return NextResponse.json({ documents });
    } catch (error) {
        console.error('Error fetching documents:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST add a new document to a case
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;
        const { type, url, visibility, name } = await request.json();

        if (!type || !url) {
            return NextResponse.json({ error: 'type and url required' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            select: { documents: true }
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        let documents: any[] = [];
        if (caseRecord.documents) {
            try {
                documents = JSON.parse(caseRecord.documents);
            } catch (e) {
                documents = [];
            }
        }

        const newDoc = {
            id: crypto.randomUUID(),
            name: name || type,
            type,
            url,
            visibility: visibility || 'STAFF',
            uploadedBy: session.user?.email,
            uploadedAt: new Date().toISOString()
        };

        documents.push(newDoc);

        await prisma.case.update({
            where: { id: caseId },
            data: {
                documents: JSON.stringify(documents)
            }
        });

        return NextResponse.json({ document: newDoc }, { status: 201 });
    } catch (error) {
        console.error('Error creating document:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// DELETE a document from a case
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;
        const { searchParams } = new URL(request.url);
        const documentId = searchParams.get('documentId');

        if (!documentId) {
            return NextResponse.json({ error: 'documentId is required' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            select: { documents: true }
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        let documents: any[] = [];
        if (caseRecord.documents) {
            try {
                documents = JSON.parse(caseRecord.documents);
            } catch (e) {
                documents = [];
            }
        }

        // Remove the document
        documents = documents.filter((doc: any) => doc.id !== documentId);

        await prisma.case.update({
            where: { id: caseId },
            data: {
                documents: JSON.stringify(documents)
            }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting document:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
