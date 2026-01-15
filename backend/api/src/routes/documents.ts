import { Router, Response } from 'express';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { prisma, logCaseHistory } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/documents/:id/history
 * Get document version history
 */
router.get('/:id/history', authenticate, async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;

        // Find the "seed" document to get its name, category, and caseId
        const seedDoc = await prisma.document.findUnique({
            where: { id },
            select: { name: true, category: true, caseId: true }
        });

        if (!seedDoc) {
            return res.status(404).json({ error: 'Document not found' });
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

        res.json({ history });
    } catch (error: any) {
        console.error('Error fetching document history:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * POST /api/documents/upload
 * Upload a document (general upload route)
 */
router.post('/upload', authenticate, async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { caseId, name, url, type, size, category } = req.body;

        if (!caseId || !url) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Versioning Logic
        const versioningCategories = ['TREATMENT_PLAN', 'MEDICAL_REPORT', 'PASSPORT', 'VISA'];

        // Find existing latest document with same name OR same category (for critical docs)
        const existingDocs = await prisma.document.findMany({
            where: {
                caseId,
                isLatest: true,
                OR: [
                    { name },
                    {
                        AND: [
                            { category: category },
                            { category: { in: versioningCategories } }
                        ]
                    }
                ]
            },
            orderBy: { version: 'desc' }
        });

        if (existingDocs.length > 0) {
            // Mark all matching old docs as not latest
            await prisma.document.updateMany({
                where: {
                    caseId,
                    OR: [
                        { name: name },
                        {
                            AND: [
                                { category: category },
                                { category: { in: versioningCategories } }
                            ]
                        }
                    ]
                },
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
                uploadedBy: req.user.email || req.user.id,
            },
        });

        await logCaseHistory(
            caseId,
            'DOCUMENT_UPLOADED',
            `Uploaded document: ${name} (v${version})`,
            req.user.email || req.user.id
        );

        res.json(document);
    } catch (error: any) {
        console.error('Upload Error:', error);
        res.status(500).json({ error: 'Upload failed' });
    }
});

export default router;
