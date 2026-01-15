import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// Helper functions
function timesOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
    return start1 < end2 && end1 > start2;
}

function calculateDuration(startTime: string, endTime: string): number {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    return endHour * 60 + endMin - (startHour * 60 + startMin);
}

function addMinutes(time: string, minutes: number): string {
    const [hour, min] = time.split(':').map(Number);
    let totalMin = hour * 60 + min + minutes;
    const newHour = Math.floor(totalMin / 60) % 24;
    const newMin = totalMin % 60;
    return `${String(newHour).padStart(2, '0')}:${String(newMin).padStart(2, '0')}`;
}

function subtractMinutes(time: string, minutes: number): string {
    const [hour, min] = time.split(':').map(Number);
    let totalMin = hour * 60 + min - minutes;
    if (totalMin < 0) totalMin = 0;
    const newHour = Math.floor(totalMin / 60);
    const newMin = totalMin % 60;
    return `${String(newHour).padStart(2, '0')}:${String(newMin).padStart(2, '0')}`;
}

async function detectConflicts(params: any) {
    const { hospitalId, surgeonId, bookingDate, startTime, endTime, resourceType, bufferBefore, bufferAfter } = params;

    const conflicts: any[] = [];

    // Adjust times with buffer
    const adjustedStart = subtractMinutes(startTime, bufferBefore || 0);
    const adjustedEnd = addMinutes(endTime, bufferAfter || 0);

    // Check surgeon conflicts
    if (surgeonId) {
        const surgeonBookings = await prisma.resourceBooking.findMany({
            where: {
                hospitalId,
                surgeonId,
                bookingDate,
                status: {
                    in: ['CONFIRMED', 'IN_PROGRESS'],
                },
            },
        });

        for (const booking of surgeonBookings) {
            if (timesOverlap(adjustedStart, adjustedEnd, booking.startTime, booking.endTime)) {
                conflicts.push({
                    type: 'SURGEON_BUSY',
                    message: `Surgeon is already booked from ${booking.startTime} to ${booking.endTime}`,
                    conflictingBookingId: booking.id,
                });
            }
        }
    }

    // Check resource conflicts (same type)
    const resourceBookings = await prisma.resourceBooking.findMany({
        where: {
            hospitalId,
            resourceType,
            bookingDate,
            status: {
                in: ['CONFIRMED', 'IN_PROGRESS'],
            },
        },
    });

    const overlapping = resourceBookings.filter((booking) =>
        timesOverlap(adjustedStart, adjustedEnd, booking.startTime, booking.endTime)
    );

    if (overlapping.length > 0) {
        conflicts.push({
            type: 'RESOURCE_OVERLAP',
            message: `${resourceType} has ${overlapping.length} overlapping booking(s)`,
            count: overlapping.length,
        });
    }

    return conflicts;
}

// GET /api/hospital/bookings
router.get(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const resourceType = req.query.resourceType as string | undefined;
            const surgeonId = req.query.surgeonId as string | undefined;
            const startDate = req.query.startDate as string | undefined;
            const endDate = req.query.endDate as string | undefined;
            const status = req.query.status as string | undefined;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get hospital membership
            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            // Build filter
            const where: any = {
                hospitalId: hospitalUser.hospitalId,
            };

            if (resourceType) {
                where.resourceType = resourceType;
            }

            if (surgeonId) {
                where.surgeonId = surgeonId;
            }

            if (startDate) {
                where.bookingDate = {
                    ...where.bookingDate,
                    gte: new Date(startDate),
                };
            }

            if (endDate) {
                where.bookingDate = {
                    ...where.bookingDate,
                    lte: new Date(endDate),
                };
            }

            if (status) {
                where.status = status;
            }

            const bookings = await prisma.resourceBooking.findMany({
                where,
                include: {
                    availability: true,
                    surgeon: true,
                    case: {
                        include: {
                            patient: true,
                        },
                    },
                },
                orderBy: [
                    { bookingDate: 'asc' },
                    { startTime: 'asc' },
                ],
            });

            // Parse JSON fields
            const bookingsData = bookings.map((booking) => ({
                ...booking,
                conflictDetails: booking.conflictDetails ? JSON.parse(booking.conflictDetails) : null,
            }));

            return res.json({ bookings: bookingsData });
        } catch (error) {
            console.error('Error fetching bookings:', error);
            return res.status(500).json({ error: 'Failed to fetch bookings' });
        }
    }
);

// POST /api/hospital/bookings
router.post(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const {
                availabilityId,
                caseId,
                resourceType,
                resourceName,
                surgeonId,
                bookingDate,
                startTime,
                endTime,
                duration,
                patientName,
                patientEmail,
                patientPhone,
                procedureType,
                notes,
                forceBooking,
            } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Validation
            if (!availabilityId || !bookingDate || !startTime || !endTime || !resourceType) {
                return res.status(400).json({
                    error: 'Missing required fields',
                });
            }

            // Get hospital membership
            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            // Get availability slot
            const availability = await prisma.hospitalAvailability.findFirst({
                where: {
                    id: availabilityId,
                    hospitalId: hospitalUser.hospitalId,
                },
                include: {
                    bookings: {
                        where: {
                            status: {
                                in: ['CONFIRMED', 'IN_PROGRESS'],
                            },
                        },
                    },
                },
            });

            if (!availability) {
                return res.status(404).json({
                    error: 'Availability slot not found',
                });
            }

            // Check if slot is available
            if (availability.isBlocked) {
                return res.status(400).json({
                    error: `Slot is blocked: ${availability.blockReason || 'Unavailable'}`,
                });
            }

            if (!availability.isAvailable) {
                return res.status(400).json({
                    error: 'Slot is not available',
                });
            }

            // Check capacity
            const currentBookings = availability.bookings.length;
            if (currentBookings >= availability.totalCapacity && !forceBooking) {
                return res.status(400).json({
                    error: 'Slot is fully booked',
                });
            }

            // Conflict detection
            const conflicts = await detectConflicts({
                hospitalId: hospitalUser.hospitalId,
                surgeonId,
                bookingDate: new Date(bookingDate),
                startTime,
                endTime,
                resourceType,
                bufferBefore: availability.bufferBefore,
                bufferAfter: availability.bufferAfter,
            });

            if (conflicts.length > 0 && !forceBooking) {
                return res.status(409).json({
                    error: 'Booking conflicts detected',
                    conflicts,
                    canOverride: true,
                });
            }

            // Create booking
            const booking = await prisma.resourceBooking.create({
                data: {
                    hospitalId: hospitalUser.hospitalId,
                    availabilityId,
                    caseId,
                    resourceType,
                    resourceName: resourceName || availability.resourceName,
                    surgeonId,
                    bookingDate: new Date(bookingDate),
                    startTime,
                    endTime,
                    duration: duration || calculateDuration(startTime, endTime),
                    patientName,
                    patientEmail,
                    patientPhone,
                    procedureType,
                    notes,
                    status: 'CONFIRMED',
                    hasConflict: conflicts.length > 0,
                    conflictDetails: conflicts.length > 0 ? JSON.stringify(conflicts) : null,
                    confirmedBy: userId,
                    confirmedAt: new Date(),
                    createdBy: userId,
                },
                include: {
                    availability: true,
                    surgeon: true,
                    case: true,
                },
            });

            // Update availability capacity
            await prisma.hospitalAvailability.update({
                where: { id: availabilityId },
                data: {
                    availableCapacity: {
                        decrement: 1,
                    },
                },
            });

            return res.status(201).json({ booking });
        } catch (error) {
            console.error('Error creating booking:', error);
            return res.status(500).json({ error: 'Failed to create booking' });
        }
    }
);

export default router;
