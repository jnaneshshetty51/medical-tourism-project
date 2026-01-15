import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/doctors
router.get(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const specialization = req.query.specialization as string | undefined;
            const isAvailable = req.query.isAvailable as string | undefined;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            const where: any = {
                hospitalId: hospitalUser.hospitalId,
                isActive: true,
            };

            if (specialization) where.specialization = specialization;
            if (isAvailable === 'true') where.isAvailable = true;

            const doctors = await prisma.doctor.findMany({
                where,
                include: {
                    caseAssignments: {
                        where: { status: 'ASSIGNED' },
                        take: 5,
                    },
                    testimonials: {
                        where: { isPublished: true },
                        orderBy: { rating: 'desc' },
                        take: 5,
                    },
                    verification: {
                        select: {
                            status: true,
                            credentialScore: true,
                            medicalDegreeVerified: true,
                            licenseVerified: true,
                            specializationVerified: true,
                        },
                    },
                },
                orderBy: [
                    { isFeatured: 'desc' },
                    { displayOrder: 'asc' },
                ],
            });

            // Parse JSON fields
            const doctorsWithParsed = doctors.map((doc) => ({
                ...doc,
                certifications: doc.certifications ? JSON.parse(doc.certifications) : [],
                memberships: doc.memberships ? JSON.parse(doc.memberships) : [],
                treatmentTypes: doc.treatmentTypes ? JSON.parse(doc.treatmentTypes) : [],
                languages: doc.languages ? JSON.parse(doc.languages) : [],
                awards: doc.awards ? JSON.parse(doc.awards) : [],
            }));

            return res.json({ doctors: doctorsWithParsed });
        } catch (error) {
            console.error('Error fetching doctors:', error);
            return res.status(500).json({ error: 'Failed to fetch doctors' });
        }
    }
);

// POST /api/hospital/doctors
router.post(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const {
                name,
                email,
                phone,
                photoUrl,
                title,
                specialization,
                subSpecialty,
                medicalDegree,
                university,
                graduationYear,
                licenseNumber,
                yearsExperience,
                certifications,
                memberships,
                treatmentTypes,
                languages,
                bio,
                consultationFee,
                maxCasesPerMonth,
                isFeatured,
            } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!name || !specialization || !medicalDegree) {
                return res.status(400).json({
                    error: 'Name, specialization, and degree are required',
                });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            const doctor = await prisma.doctor.create({
                data: {
                    hospitalId: hospitalUser.hospitalId,
                    name,
                    email,
                    phone,
                    photoUrl,
                    title,
                    specialization,
                    subSpecialty,
                    medicalDegree,
                    university,
                    graduationYear,
                    licenseNumber,
                    yearsExperience,
                    certifications: certifications ? JSON.stringify(certifications) : null,
                    memberships: memberships ? JSON.stringify(memberships) : null,
                    treatmentTypes: treatmentTypes ? JSON.stringify(treatmentTypes) : null,
                    languages: languages ? JSON.stringify(languages) : null,
                    bio,
                    consultationFee,
                    maxCasesPerMonth: maxCasesPerMonth || 20,
                    isFeatured: isFeatured || false,
                    verificationStatus: 'PENDING',
                    isVerified: false,
                },
            });

            return res.status(201).json({ doctor });
        } catch (error) {
            console.error('Error creating doctor:', error);
            return res.status(500).json({ error: 'Failed to create doctor' });
        }
    }
);

export default router;
