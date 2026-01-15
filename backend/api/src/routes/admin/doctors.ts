/**
 * Admin API - Doctor Management Routes
 * Allows admins to create, update, and manage doctors
 */

import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from 'bcryptjs';

const router = Router();

// GET /api/admin/doctors
router.get(
    '/',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const page = parseInt((req.query.page as string) || '1');
            const limit = parseInt((req.query.limit as string) || '20');
            const search = req.query.search as string | undefined;
            const status = req.query.status as string | undefined;
            const hospitalId = req.query.hospitalId as string | undefined;
            const specialization = req.query.specialization as string | undefined;

            const skip = (page - 1) * limit;

            const where: any = {};

            if (search) {
                where.OR = [
                    { name: { contains: search, mode: 'insensitive' } },
                    { email: { contains: search, mode: 'insensitive' } },
                    { phone: { contains: search, mode: 'insensitive' } },
                    { licenseNumber: { contains: search, mode: 'insensitive' } },
                ];
            }

            if (status) {
                if (status === 'ACTIVE') {
                    where.isActive = true;
                } else if (status === 'INACTIVE') {
                    where.isActive = false;
                } else if (status === 'SUSPENDED') {
                    where.isActive = false;
                    where.verificationStatus = 'REJECTED';
                }
            }

            if (hospitalId) {
                where.hospitalId = hospitalId;
            }

            if (specialization) {
                where.specialization = specialization;
            }

            const [doctors, total] = await Promise.all([
                prisma.doctor.findMany({
                    where,
                    include: {
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                        verification: {
                            select: {
                                status: true,
                                licenseVerified: true,
                            },
                        },
                    },
                    skip,
                    take: limit,
                    orderBy: { createdAt: 'desc' },
                }),
                prisma.doctor.count({ where }),
            ]);

            // Transform to match admin app interface
            const transformedDoctors = doctors.map((doctor) => {
                const nameParts = doctor.name.split(' ');
                const firstName = nameParts[0] || '';
                const lastName = nameParts.slice(1).join(' ') || '';

                let status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' = 'ACTIVE';
                if (!doctor.isActive) {
                    status = doctor.verificationStatus === 'REJECTED' ? 'SUSPENDED' : 'INACTIVE';
                }

                let licenseStatus: 'VERIFIED' | 'PENDING' | 'REJECTED' | 'EXPIRED' = 'PENDING';
                if (doctor.verification?.licenseVerified) {
                    licenseStatus = 'VERIFIED';
                } else if (doctor.verificationStatus === 'REJECTED') {
                    licenseStatus = 'REJECTED';
                }

                const credentials: string[] = [];
                if (doctor.medicalDegree) credentials.push(doctor.medicalDegree);
                if (doctor.certifications) {
                    try {
                        const certs = JSON.parse(doctor.certifications);
                        if (Array.isArray(certs)) {
                            certs.forEach((cert: any) => {
                                if (cert.name) credentials.push(cert.name);
                            });
                        }
                    } catch (e) {
                        // Ignore parse errors
                    }
                }

                return {
                    id: doctor.id,
                    firstName,
                    lastName,
                    email: doctor.email || '',
                    phone: doctor.phone || undefined,
                    specialization: doctor.specialization,
                    credentials,
                    licenseNumber: doctor.licenseNumber || '',
                    licenseStatus,
                    hospitalId: doctor.hospitalId,
                    hospitalName: doctor.hospital.name,
                    status,
                    createdAt: doctor.createdAt.toISOString(),
                    updatedAt: doctor.updatedAt.toISOString(),
                };
            });

            return res.json({
                doctors: transformedDoctors,
                total,
                page,
                limit,
            });
        } catch (error) {
            console.error('Error fetching doctors:', error);
            return res.status(500).json({ error: 'Failed to fetch doctors' });
        }
    }
);

// GET /api/admin/doctors/:id
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;

            const doctor = await prisma.doctor.findUnique({
                where: { id },
                include: {
                    hospital: {
                        select: {
                            id: true,
                            name: true,
                            city: true,
                            country: true,
                        },
                    },
                    verification: true,
                    caseAssignments: {
                        where: { status: 'ASSIGNED' },
                        include: {
                            case: {
                                select: {
                                    id: true,
                                    status: true,
                                },
                            },
                        },
                    },
                    medicalOpinions: {
                        take: 10,
                        orderBy: { createdAt: 'desc' },
                        select: {
                            id: true,
                            createdAt: true,
                            caseId: true,
                        },
                    },
                    testimonials: {
                        where: { isPublished: true },
                        take: 5,
                        orderBy: { rating: 'desc' },
                    },
                },
            });

            if (!doctor) {
                return res.status(404).json({ error: 'Doctor not found' });
            }

            // Calculate performance metrics
            const totalCases = doctor.caseAssignments.length;
            const completedCases = await prisma.caseAssignment.count({
                where: {
                    doctorId: id,
                    status: 'COMPLETED',
                },
            });
            const pendingCases = await prisma.caseAssignment.count({
                where: {
                    doctorId: id,
                    status: { in: ['ASSIGNED', 'ACCEPTED'] },
                },
            });

            // Calculate average response time (hours)
            const opinions = await prisma.medicalOpinion.findMany({
                where: { doctorId: id },
                select: {
                    createdAt: true,
                    case: {
                        select: {
                            caseAssignments: {
                                where: { doctorId: id },
                                select: { assignedAt: true },
                                take: 1,
                            },
                        },
                    },
                },
                take: 100,
            });

            let avgResponseTime = 0;
            if (opinions.length > 0) {
                const responseTimes = opinions
                    .map((opinion) => {
                        const assignment = opinion.case.caseAssignments[0];
                        if (assignment) {
                            const hours =
                                (opinion.createdAt.getTime() - assignment.assignedAt.getTime()) /
                                (1000 * 60 * 60);
                            return hours;
                        }
                        return null;
                    })
                    .filter((time): time is number => time !== null);

                if (responseTimes.length > 0) {
                    avgResponseTime =
                        responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
                }
            }

            // Calculate revision rate
            const totalOpinions = await prisma.medicalOpinion.count({
                where: { doctorId: id },
            });
            const revisedOpinions = await prisma.medicalOpinion.count({
                where: {
                    doctorId: id,
                    revisionRequested: true,
                },
            });
            const revisionRate = totalOpinions > 0 ? (revisedOpinions / totalOpinions) * 100 : 0;

            // Calculate average rating
            const avgRating =
                doctor.testimonials.length > 0
                    ? doctor.testimonials.reduce((sum, t) => sum + t.rating, 0) /
                      doctor.testimonials.length
                    : 0;

            const nameParts = doctor.name.split(' ');
            const firstName = nameParts[0] || '';
            const lastName = nameParts.slice(1).join(' ') || '';

            let status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' = 'ACTIVE';
            if (!doctor.isActive) {
                status = doctor.verificationStatus === 'REJECTED' ? 'SUSPENDED' : 'INACTIVE';
            }

            let licenseStatus: 'VERIFIED' | 'PENDING' | 'REJECTED' | 'EXPIRED' = 'PENDING';
            if (doctor.verification?.licenseVerified) {
                licenseStatus = 'VERIFIED';
            } else if (doctor.verificationStatus === 'REJECTED') {
                licenseStatus = 'REJECTED';
            }

            const credentials: any[] = [];
            if (doctor.medicalDegree) {
                credentials.push({
                    id: `degree-${doctor.id}`,
                    type: 'DEGREE' as const,
                    name: doctor.medicalDegree,
                    issuingOrganization: doctor.university || 'Unknown',
                    issueDate: doctor.graduationYear
                        ? new Date(doctor.graduationYear, 0, 1).toISOString()
                        : new Date().toISOString(),
                    verified: doctor.verification?.medicalDegreeVerified || false,
                });
            }
            if (doctor.certifications) {
                try {
                    const certs = JSON.parse(doctor.certifications);
                    if (Array.isArray(certs)) {
                        certs.forEach((cert: any, index: number) => {
                            credentials.push({
                                id: `cert-${doctor.id}-${index}`,
                                type: 'CERTIFICATION' as const,
                                name: cert.name || 'Unknown',
                                issuingOrganization: cert.issuer || 'Unknown',
                                issueDate: cert.year
                                    ? new Date(cert.year, 0, 1).toISOString()
                                    : new Date().toISOString(),
                                expiryDate: cert.expiryDate || undefined,
                                documentUrl: cert.documentUrl || undefined,
                                verified: doctor.verification?.certificationsVerified || false,
                            });
                        });
                    }
                } catch (e) {
                    // Ignore parse errors
                }
            }

            return res.json({
                doctor: {
                    id: doctor.id,
                    firstName,
                    lastName,
                    email: doctor.email || '',
                    phone: doctor.phone || undefined,
                    specialization: doctor.specialization,
                    credentials: credentials.map((c) => c.name),
                    licenseNumber: doctor.licenseNumber || '',
                    licenseStatus,
                    hospitalId: doctor.hospitalId,
                    hospitalName: doctor.hospital.name,
                    status,
                    createdAt: doctor.createdAt.toISOString(),
                    updatedAt: doctor.updatedAt.toISOString(),
                },
                performance: {
                    doctorId: doctor.id,
                    opinionsSubmitted: totalOpinions,
                    avgResponseTime: Math.round(avgResponseTime * 10) / 10,
                    revisionRate: Math.round(revisionRate * 10) / 10,
                    totalCases,
                    completedCases,
                    pendingCases,
                    averageRating: Math.round(avgRating * 10) / 10,
                },
                credentials,
                opinionScopeRestrictions: [], // TODO: Implement if needed
            });
        } catch (error) {
            console.error('Error fetching doctor:', error);
            return res.status(500).json({ error: 'Failed to fetch doctor' });
        }
    }
);

// POST /api/admin/doctors
router.post(
    '/',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const {
                firstName,
                lastName,
                email,
                phone,
                hospitalId,
                specialization,
                subSpecialty,
                medicalDegree,
                university,
                graduationYear,
                licenseNumber,
                yearsExperience,
                title,
                photoUrl,
                bio,
                consultationFee,
                maxCasesPerMonth,
                isFeatured,
                password, // Optional: create user account
            } = req.body;

            // Validation
            if (!firstName || !lastName) {
                return res.status(400).json({ error: 'First name and last name are required' });
            }

            if (!hospitalId) {
                return res.status(400).json({ error: 'Hospital ID is required' });
            }

            if (!specialization || !medicalDegree) {
                return res.status(400).json({
                    error: 'Specialization and medical degree are required',
                });
            }

            // Verify hospital exists
            const hospital = await prisma.hospital.findUnique({
                where: { id: hospitalId },
            });

            if (!hospital) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            // Check if email already exists
            if (email) {
                const existingUser = await prisma.user.findUnique({
                    where: { email },
                });

                if (existingUser) {
                    return res.status(400).json({ error: 'Email already in use' });
                }
            }

            const name = `${firstName} ${lastName}`.trim();

            // Create user account if password provided
            let userId: string | undefined;
            if (email && password) {
                const hashedPassword = await bcrypt.hash(password, 10);
                const user = await prisma.user.create({
                    data: {
                        name,
                        email,
                        phone,
                        password: hashedPassword,
                        role: ROLES.DOCTOR,
                    },
                });
                userId = user.id;
            }

            // Create doctor
            const doctor = await prisma.doctor.create({
                data: {
                    hospitalId,
                    userId,
                    name,
                    email,
                    phone,
                    photoUrl,
                    title,
                    specialization,
                    subSpecialty,
                    medicalDegree,
                    university,
                    graduationYear: graduationYear ? parseInt(graduationYear) : undefined,
                    licenseNumber,
                    yearsExperience: yearsExperience ? parseInt(yearsExperience) : undefined,
                    bio,
                    consultationFee: consultationFee ? parseFloat(consultationFee) : undefined,
                    maxCasesPerMonth: maxCasesPerMonth ? parseInt(maxCasesPerMonth) : 20,
                    isFeatured: isFeatured || false,
                    verificationStatus: 'PENDING',
                    isVerified: false,
                    isActive: true,
                },
            });

            return res.status(201).json({ doctor });
        } catch (error: any) {
            console.error('Error creating doctor:', error);
            if (error.code === 'P2002') {
                return res.status(400).json({ error: 'Email or license number already exists' });
            }
            return res.status(500).json({ error: 'Failed to create doctor' });
        }
    }
);

// PATCH /api/admin/doctors/:id
router.patch(
    '/:id',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;
            const {
                firstName,
                lastName,
                email,
                phone,
                hospitalId,
                specialization,
                subSpecialty,
                medicalDegree,
                university,
                graduationYear,
                licenseNumber,
                yearsExperience,
                title,
                photoUrl,
                bio,
                consultationFee,
                maxCasesPerMonth,
                isFeatured,
                isActive,
            } = req.body;

            // Check if doctor exists
            const existingDoctor = await prisma.doctor.findUnique({
                where: { id },
                include: { user: true },
            });

            if (!existingDoctor) {
                return res.status(404).json({ error: 'Doctor not found' });
            }

            // Update user if email/phone changed
            if (existingDoctor.userId && (email || phone)) {
                const userUpdateData: any = {};
                if (email && email !== existingDoctor.email) {
                    // Check if email is already in use
                    const emailUser = await prisma.user.findUnique({
                        where: { email },
                    });
                    if (emailUser && emailUser.id !== existingDoctor.userId) {
                        return res.status(400).json({ error: 'Email already in use' });
                    }
                    userUpdateData.email = email;
                }
                if (phone && phone !== existingDoctor.phone) {
                    userUpdateData.phone = phone;
                }
                if (firstName || lastName) {
                    const name = `${firstName || existingDoctor.name.split(' ')[0]} ${lastName || existingDoctor.name.split(' ').slice(1).join(' ')}`.trim();
                    userUpdateData.name = name;
                }

                if (Object.keys(userUpdateData).length > 0) {
                    await prisma.user.update({
                        where: { id: existingDoctor.userId },
                        data: userUpdateData,
                    });
                }
            }

            // Build update data
            const updateData: any = {};

            if (firstName || lastName) {
                updateData.name = `${firstName || existingDoctor.name.split(' ')[0]} ${lastName || existingDoctor.name.split(' ').slice(1).join(' ')}`.trim();
            }
            if (email !== undefined) updateData.email = email;
            if (phone !== undefined) updateData.phone = phone;
            if (hospitalId !== undefined) {
                // Verify hospital exists
                const hospital = await prisma.hospital.findUnique({
                    where: { id: hospitalId },
                });
                if (!hospital) {
                    return res.status(404).json({ error: 'Hospital not found' });
                }
                updateData.hospitalId = hospitalId;
            }
            if (specialization !== undefined) updateData.specialization = specialization;
            if (subSpecialty !== undefined) updateData.subSpecialty = subSpecialty;
            if (medicalDegree !== undefined) updateData.medicalDegree = medicalDegree;
            if (university !== undefined) updateData.university = university;
            if (graduationYear !== undefined)
                updateData.graduationYear = graduationYear ? parseInt(graduationYear) : null;
            if (licenseNumber !== undefined) updateData.licenseNumber = licenseNumber;
            if (yearsExperience !== undefined)
                updateData.yearsExperience = yearsExperience ? parseInt(yearsExperience) : null;
            if (title !== undefined) updateData.title = title;
            if (photoUrl !== undefined) updateData.photoUrl = photoUrl;
            if (bio !== undefined) updateData.bio = bio;
            if (consultationFee !== undefined)
                updateData.consultationFee = consultationFee ? parseFloat(consultationFee) : null;
            if (maxCasesPerMonth !== undefined)
                updateData.maxCasesPerMonth = maxCasesPerMonth ? parseInt(maxCasesPerMonth) : 20;
            if (isFeatured !== undefined) updateData.isFeatured = isFeatured;
            if (isActive !== undefined) updateData.isActive = isActive;

            const doctor = await prisma.doctor.update({
                where: { id },
                data: updateData,
            });

            return res.json({ doctor });
        } catch (error: any) {
            console.error('Error updating doctor:', error);
            if (error.code === 'P2002') {
                return res.status(400).json({ error: 'Email or license number already exists' });
            }
            return res.status(500).json({ error: 'Failed to update doctor' });
        }
    }
);

// POST /api/admin/doctors/:id/activate
router.post(
    '/:id/activate',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;

            await prisma.doctor.update({
                where: { id },
                data: { isActive: true },
            });

            return res.json({ success: true });
        } catch (error) {
            console.error('Error activating doctor:', error);
            return res.status(500).json({ error: 'Failed to activate doctor' });
        }
    }
);

// POST /api/admin/doctors/:id/deactivate
router.post(
    '/:id/deactivate',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;
            const { reason } = req.body;

            const existingDoctor = await prisma.doctor.findUnique({
                where: { id },
                select: { verificationNotes: true },
            });

            if (!existingDoctor) {
                return res.status(404).json({ error: 'Doctor not found' });
            }

            await prisma.doctor.update({
                where: { id },
                data: {
                    isActive: false,
                    verificationNotes: reason
                        ? `${existingDoctor.verificationNotes || ''}\nDeactivated: ${reason}`.trim()
                        : existingDoctor.verificationNotes,
                },
            });

            return res.json({ success: true });
        } catch (error) {
            console.error('Error deactivating doctor:', error);
            return res.status(500).json({ error: 'Failed to deactivate doctor' });
        }
    }
);

// POST /api/admin/doctors/:id/verify-license
router.post(
    '/:id/verify-license',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;
            const userId = req.user?.id;

            // Get or create verification record
            let verification = await prisma.doctorVerification.findUnique({
                where: { doctorId: id },
            });

            if (!verification) {
                verification = await prisma.doctorVerification.create({
                    data: {
                        doctorId: id,
                        licenseVerified: true,
                        reviewedBy: userId,
                        reviewedAt: new Date(),
                    },
                });
            } else {
                verification = await prisma.doctorVerification.update({
                    where: { doctorId: id },
                    data: {
                        licenseVerified: true,
                        reviewedBy: userId,
                        reviewedAt: new Date(),
                    },
                });
            }

            // Update doctor verification status
            await prisma.doctor.update({
                where: { id },
                data: {
                    verificationStatus: 'VERIFIED',
                    isVerified: true,
                    verifiedAt: new Date(),
                    verifiedBy: userId,
                },
            });

            return res.json({ success: true, verification });
        } catch (error) {
            console.error('Error verifying license:', error);
            return res.status(500).json({ error: 'Failed to verify license' });
        }
    }
);

export default router;
