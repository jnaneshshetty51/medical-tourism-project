import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * POST /api/patient/complete-profile
 * Complete patient profile with additional information
 */
router.post(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const {
                phone,
                dateOfBirth,
                gender,
                country,
                city,
                address,
                emergencyContact,
                emergencyPhone,
                passportNumber,
                passportExpiry,
                passportCopyUrl,
                medicalConcern,
                budget,
                destination,
            } = req.body;

            // Update user profile
            await prisma.user.update({
                where: { id: userId },
                data: {
                    phone: phone || null,
                    dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
                    gender: gender || null,
                    country: country || null,
                    city: city || null,
                    address: address || null,
                    emergencyContact: emergencyContact || null,
                    emergencyPhone: emergencyPhone || null,
                    passportNumber: passportNumber || null,
                    passportExpiry: passportExpiry ? new Date(passportExpiry) : null,
                    passportCopyUrl: passportCopyUrl || null,
                    profileCompleted: true,
                },
            });

            // Get user for email
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: { email: true, name: true },
            });

            // Update or create patient profile
            const patient = await prisma.patient.findUnique({
                where: { userId },
            });

            if (patient) {
                await prisma.patient.update({
                    where: { id: patient.id },
                    data: {
                        phone: phone || patient.phone,
                        gender: gender || patient.gender,
                        country: country || patient.country,
                        city: city || patient.city,
                    },
                });
            } else {
                await prisma.patient.create({
                    data: {
                        userId,
                        phone: phone || null,
                        gender: gender || null,
                        country: country || null,
                        city: city || null,
                    },
                });
            }

            // Create a new Lead for Admin Dashboard if medical requirements are present
            if (medicalConcern) {
                // Check if active lead already exists for this user to avoid duplicates
                const existingLead = await prisma.hospitalLead.findFirst({
                    where: {
                        email: user?.email || '',
                        status: { in: ['NEW', 'CONTACTED', 'QUALIFIED'] },
                    },
                });

                if (!existingLead) {
                    await prisma.hospitalLead.create({
                        data: {
                            email: user?.email || '',
                            name: user?.name,
                            phone: phone || null,
                            country: destination === 'Undecided' ? country : destination, // Use preferred dest or home country
                            treatmentType: medicalConcern,
                            budgetRange: budget,
                            urgency: 'EXPLORING', // Default to exploring
                            source: 'WEBSITE_PROFILE',
                            status: 'NEW',
                            hospitalId: undefined, // Platform Lead
                            createdBy: userId,
                            notes: `Profile completed. Home Country: ${country}. Preferred Destination: ${destination}`,
                        },
                    });
                }
            }

            return res.json({ message: 'Profile completed successfully' });
        } catch (error: any) {
            console.error('Complete profile error:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
