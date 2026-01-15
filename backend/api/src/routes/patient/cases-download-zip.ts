import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';
// @ts-ignore - JSZip doesn't have great TypeScript support
import JSZip from 'jszip';

const router = Router();

/**
 * POST /api/patient/cases/:id/documents/download-zip
 * Download case documents as ZIP file
 */
router.post(
    '/:id/documents/download-zip',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;
            const { documentIds } = req.body; // Optional: specific document IDs, or all if not provided

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Verify access to case
            const caseRecord = await prisma.case.findUnique({
                where: { id: caseId },
                select: { patientId: true },
            });

            if (!caseRecord) {
                return res.status(404).json({ error: 'Case not found' });
            }

            if (caseRecord.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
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
            if (!documentIds) {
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
                return res.status(404).json({ error: 'No documents found' });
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

            // Get case details for filename
            const caseDetails = await prisma.case.findUnique({
                where: { id: caseId },
                select: { treatmentType: true, destinationCity: true },
            });

            const caseName = `${caseDetails?.treatmentType || 'Case'}_${caseDetails?.destinationCity || 'Documents'}`.replace(
                /[^a-zA-Z0-9.-]/g,
                '_'
            );
            const filename = `${caseName}_${new Date().toISOString().split('T')[0]}.zip`;

            // Return ZIP file
            res.setHeader('Content-Type', 'application/zip');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.setHeader('Content-Length', zipBuffer.length.toString());
            res.send(zipBuffer);
        } catch (error: any) {
            console.error('Error creating ZIP:', error);
            return res.status(500).json({ error: 'Failed to create ZIP file' });
        }
    }
);

export default router;
