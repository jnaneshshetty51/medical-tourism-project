import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import {
    prisma,
    requireHospitalSession,
    ensureCaseAccess,
    logCaseHistory,
} from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/cases/:id/documents
router.get(
    '/:id/documents',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            await ensureCaseAccess(caseId, hospitalId);

            const documents = await prisma.document.findMany({
                where: {
                    caseId,
                    visibleToHospital: true,
                    isLatest: true,
                },
                orderBy: { createdAt: 'desc' },
            });

            return res.json({ documents });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error fetching hospital documents', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// POST /api/hospital/cases/:id/documents
router.post(
    '/:id/documents',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            // Get hospital name for logging
            const hospital = await prisma.hospital.findUnique({
                where: { id: hospitalId },
                select: { name: true },
            });
            const hospitalName = hospital?.name || 'Hospital';

            const {
                name,
                url,
                type,
                size,
                category,
                visibleToPatient = false,
                notes,
            } = req.body;

            if (!name || !url) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            await ensureCaseAccess(caseId, hospitalId);

            // Versioning Logic
            const versioningCategories = ['TREATMENT_PLAN', 'MEDICAL_REPORT', 'PASSPORT', 'VISA'];
            const existingDocs = await prisma.document.findMany({
                where: {
                    caseId,
                    isLatest: true,
                    OR: [
                        { name: name },
                        {
                            AND: [
                                { category: category },
                                { category: { in: versioningCategories } },
                            ],
                        },
                    ],
                },
                orderBy: { version: 'desc' },
            });

            // Mark old versions as not latest
            if (existingDocs.length > 0) {
                await prisma.document.updateMany({
                    where: {
                        caseId,
                        OR: [
                            { name: name },
                            {
                                AND: [
                                    { category: category },
                                    { category: { in: versioningCategories } },
                                ],
                            },
                        ],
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
                    type: type || 'application/octet-stream',
                    size,
                    category: category || 'HOSPITAL_UPLOAD',
                    version,
                    isLatest: true,
                    uploadedBy: hospitalName,
                    scope: 'HOSPITAL_UPLOAD',
                    visibleToPatient,
                    visibleToHospital: true,
                    notes,
                },
            });

            await logCaseHistory(
                caseId,
                'DOCUMENT_UPLOADED',
                `${hospitalName} uploaded ${name}`,
                userId
            );

            return res.status(201).json({ document });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error uploading hospital document', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
