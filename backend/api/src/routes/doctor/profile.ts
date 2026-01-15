import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from 'bcryptjs';

const router = Router();

// GET /api/doctor/profile
router.get(
    '/',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get user info
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    preferredLanguage: true,
                },
            });

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            // Get doctor profile
            const doctor = await prisma.doctor.findFirst({
                where: { userId },
                include: {
                    hospital: {
                        select: {
                            id: true,
                            name: true,
                            city: true,
                        },
                    },
                },
            });

            if (!doctor) {
                return res.status(404).json({ error: 'Doctor profile not found' });
            }

            return res.json({
                profile: {
                    user,
                    doctor,
                },
            });
        } catch (error) {
            console.error('Error fetching doctor profile:', error);
            return res.status(500).json({ error: 'Failed to fetch profile' });
        }
    }
);

// PATCH /api/doctor/profile
router.patch(
    '/',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const {
                // User fields
                name,
                phone,
                password,
                preferredLanguage,
                // Doctor fields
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
                consultationCurrency,
                acceptsNewPatients,
            } = req.body;

            // Validation
            if (name !== undefined && (!name || name.length < 2)) {
                return res.status(400).json({
                    error: 'Name must be at least 2 characters long',
                });
            }

            if (password !== undefined && password.length < 6) {
                return res.status(400).json({
                    error: 'Password must be at least 6 characters long',
                });
            }

            if (specialization !== undefined && !specialization) {
                return res.status(400).json({
                    error: 'Specialization is required',
                });
            }

            if (yearsExperience !== undefined && yearsExperience < 0) {
                return res.status(400).json({
                    error: 'Years of experience must be a positive number',
                });
            }

            // Update user fields
            const userUpdateData: any = {};
            if (name !== undefined) userUpdateData.name = name;
            if (phone !== undefined) userUpdateData.phone = phone;
            if (preferredLanguage !== undefined) userUpdateData.preferredLanguage = preferredLanguage;
            if (password) {
                userUpdateData.password = await bcrypt.hash(password, 10);
            }

            if (Object.keys(userUpdateData).length > 0) {
                await prisma.user.update({
                    where: { id: userId },
                    data: userUpdateData,
                });
            }

            // Update doctor fields
            const doctorUpdateData: any = {};
            if (photoUrl !== undefined) doctorUpdateData.photoUrl = photoUrl;
            if (title !== undefined) doctorUpdateData.title = title;
            if (specialization !== undefined) doctorUpdateData.specialization = specialization;
            if (subSpecialty !== undefined) doctorUpdateData.subSpecialty = subSpecialty;
            if (medicalDegree !== undefined) doctorUpdateData.medicalDegree = medicalDegree;
            if (university !== undefined) doctorUpdateData.university = university;
            if (graduationYear !== undefined) doctorUpdateData.graduationYear = graduationYear;
            if (licenseNumber !== undefined) doctorUpdateData.licenseNumber = licenseNumber;
            if (yearsExperience !== undefined) doctorUpdateData.yearsExperience = yearsExperience;
            if (certifications !== undefined)
                doctorUpdateData.certifications = JSON.stringify(certifications);
            if (memberships !== undefined) doctorUpdateData.memberships = JSON.stringify(memberships);
            if (treatmentTypes !== undefined)
                doctorUpdateData.treatmentTypes = JSON.stringify(treatmentTypes);
            if (languages !== undefined) doctorUpdateData.languages = JSON.stringify(languages);
            if (bio !== undefined) doctorUpdateData.bio = bio;
            if (consultationFee !== undefined) doctorUpdateData.consultationFee = consultationFee;
            if (consultationCurrency !== undefined)
                doctorUpdateData.consultationCurrency = consultationCurrency;
            if (acceptsNewPatients !== undefined)
                doctorUpdateData.acceptsNewPatients = acceptsNewPatients;

            const doctor = await prisma.doctor.updateMany({
                where: { userId },
                data: doctorUpdateData,
            });

            if (doctor.count === 0) {
                return res.status(404).json({ error: 'Doctor profile not found' });
            }

            // Fetch updated profile
            const updatedUser = await prisma.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    preferredLanguage: true,
                },
            });

            const updatedDoctor = await prisma.doctor.findFirst({
                where: { userId },
                include: {
                    hospital: {
                        select: {
                            id: true,
                            name: true,
                            city: true,
                        },
                    },
                },
            });

            return res.json({
                profile: {
                    user: updatedUser,
                    doctor: updatedDoctor,
                },
                success: true,
            });
        } catch (error) {
            console.error('Error updating doctor profile:', error);
            return res.status(500).json({ error: 'Failed to update profile' });
        }
    }
);

export default router;
