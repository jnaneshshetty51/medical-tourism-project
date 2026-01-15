import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
// @ts-ignore - JSZip doesn't have great TypeScript support
import JSZip from 'jszip';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;
        const body = await request.json();
        const { documentIds } = body; // Optional: specific document IDs, or all if not provided

        // Verify access to case
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            select: { patientId: true },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseRecord.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Fetch documents from Document table
        const where: any = {
            caseId,
            visibleToPatient: true,
        };

        if (documentIds && Array.isArray(documentIds) && documentIds.length > 0) {
            where.id = { in: documentIds };
        }

        // Get latest versions only for ZIP download
        const documents = await prisma.document.findMany({
            where: {
                ...where,
                isLatest: true,
            },
            select: {
                id: true,
                name: true,
                url: true,
                type: true,
                category: true,
                createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        // Also check legacy documents
        let legacyDocs: any[] = [];
        if (caseRecord && !documentIds) {
            // If no specific IDs, also include legacy docs
            const fullCase = await prisma.case.findUnique({
                where: { id: caseId },
                select: { documents: true },
            });
            if (fullCase?.documents) {
                try {
                    legacyDocs = JSON.parse(fullCase.documents);
                } catch {
                    legacyDocs = [];
                }
            }
        }

        if (documents.length === 0 && legacyDocs.length === 0) {
            return NextResponse.json({ error: 'No documents found' }, { status: 404 });
        }

        // Create ZIP file
        const zip = new JSZip();
        const folder = zip.folder('documents') || zip;

        // Download and add documents to ZIP
        const downloadPromises: Promise<void>[] = [];

        // Helper function to download file
        const downloadFile = async (url: string, name: string, createdAt: Date | string) => {
            try {
                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error(`Failed to fetch ${name}: ${response.statusText}`);
                }
                const buffer = await response.arrayBuffer();
                
                // Create a safe filename
                const sanitizedName = name.replace(/[^a-zA-Z0-9.-]/g, '_');
                const ext = name.split('.').pop() || 'bin';
                const timestamp = new Date(createdAt).toISOString().split('T')[0];
                const filename = `${sanitizedName}_${timestamp}.${ext}`;
                
                folder.file(filename, buffer);
            } catch (error) {
                console.error(`Error downloading ${name}:`, error);
                // Continue with other files even if one fails
            }
        };

        // Add new Document table documents
        for (const doc of documents) {
            downloadPromises.push(downloadFile(doc.url, doc.name, doc.createdAt));
        }

        // Add legacy documents
        for (const doc of legacyDocs) {
            if (documentIds && !documentIds.includes(doc.id)) continue; // Skip if specific IDs requested
            const uploadDate = doc.uploadedAt || doc.createdAt || new Date();
            downloadPromises.push(downloadFile(doc.url, doc.name, uploadDate));
        }

        // Wait for all downloads
        await Promise.all(downloadPromises);

        // Generate ZIP buffer
        const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });

        // Return ZIP file
        const caseDetails = await prisma.case.findUnique({
            where: { id: caseId },
            select: { treatmentType: true, destinationCity: true },
        });

        const caseName = `${caseDetails?.treatmentType || 'Case'}_${caseDetails?.destinationCity || 'Documents'}`.replace(/[^a-zA-Z0-9.-]/g, '_');
        const filename = `${caseName}_${new Date().toISOString().split('T')[0]}.zip`;

        return new NextResponse(zipBuffer as unknown as BodyInit, {
            headers: {
                'Content-Type': 'application/zip',
                'Content-Disposition': `attachment; filename="${filename}"`,
                'Content-Length': zipBuffer.length.toString(),
            },
        });
    } catch (error) {
        console.error('Error creating ZIP:', error);
        return NextResponse.json({ error: 'Failed to create ZIP file' }, { status: 500 });
    }
}

