import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET all versions of documents for a case, grouped by name
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;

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

        // Fetch all documents (including all versions)
        const documents = await prisma.document.findMany({
            where: {
                caseId,
                visibleToPatient: true,
            },
            select: {
                id: true,
                name: true,
                url: true,
                type: true,
                size: true,
                category: true,
                version: true,
                isLatest: true,
                uploadedBy: true,
                createdAt: true,
            },
            orderBy: [
                { name: 'asc' },
                { version: 'desc' }, // Latest version first
            ],
        });

        // Group documents by name
        const groupedDocs: Record<string, typeof documents> = {};
        documents.forEach((doc) => {
            if (!groupedDocs[doc.name]) {
                groupedDocs[doc.name] = [];
            }
            groupedDocs[doc.name].push(doc);
        });

        // Also check legacy documents and merge with Document table data
        const fullCase = await prisma.case.findUnique({
            where: { id: caseId },
            select: { documents: true },
        });

        if (fullCase?.documents) {
            try {
                const legacyDocs: any[] = JSON.parse(fullCase.documents);
                
                // Add legacy docs as version 1 if not already in groupedDocs
                legacyDocs.forEach((legacyDoc: any) => {
                    // Check if this legacy doc has a corresponding Document record
                    const hasDocRecord = documents.some((d) => d.id === legacyDoc.id);
                    
                    if (!hasDocRecord && legacyDoc.url) {
                        // Add as version 1
                        if (!groupedDocs[legacyDoc.name]) {
                            groupedDocs[legacyDoc.name] = [];
                        }
                        // Only add if not already present
                        const alreadyExists = groupedDocs[legacyDoc.name].some(
                            (d) => d.url === legacyDoc.url
                        );
                        if (!alreadyExists) {
                            groupedDocs[legacyDoc.name].push({
                                id: legacyDoc.id || `legacy-${Date.now()}`,
                                name: legacyDoc.name,
                                url: legacyDoc.url,
                                type: legacyDoc.type || 'application/octet-stream',
                                size: legacyDoc.size || null,
                                category: legacyDoc.category || null,
                                version: 1,
                                isLatest: groupedDocs[legacyDoc.name].length === 0, // Latest if no other versions
                                uploadedBy: legacyDoc.uploadedBy || null,
                                createdAt: legacyDoc.uploadedAt 
                                    ? new Date(legacyDoc.uploadedAt)
                                    : new Date(),
                            } as any);
                        }
                    }
                });
            } catch (error) {
                console.error('Error parsing legacy documents:', error);
            }
        }

        // Convert to array format and sort versions
        const documentGroups = Object.entries(groupedDocs).map(([name, versions]) => {
            // Sort versions by version number (descending)
            const sortedVersions = [...versions].sort((a, b) => b.version - a.version);
            // Mark the first one as latest if not already marked
            if (sortedVersions.length > 0 && !sortedVersions[0].isLatest) {
                sortedVersions[0].isLatest = true;
            }
            
            return {
                name,
                versions: sortedVersions.map((doc) => ({
                    id: doc.id,
                    url: doc.url,
                    type: doc.type,
                    size: doc.size,
                    category: doc.category,
                    version: doc.version,
                    isLatest: doc.isLatest,
                    uploadedBy: doc.uploadedBy,
                    createdAt: doc.createdAt instanceof Date 
                        ? doc.createdAt.toISOString() 
                        : new Date(doc.createdAt).toISOString(),
                })),
                latestVersion: sortedVersions[0],
                totalVersions: sortedVersions.length,
            };
        });

        return NextResponse.json({ documents: documentGroups });
    } catch (error) {
        console.error('Error fetching document versions:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

