import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

// Get all available time slots
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const staffId = searchParams.get('staffId');

        const where: any = {};

        if (startDate || endDate) {
            where.date = {};
            if (startDate) {
                where.date.gte = new Date(startDate);
            }
            if (endDate) {
                where.date.lte = new Date(endDate);
            }
        }

        if (staffId) {
            where.staffId = staffId;
        }

        const slots = await prisma.availableTimeSlot.findMany({
            where,
            include: {
                appointment: {
                    select: {
                        id: true,
                        title: true,
                        status: true,
                    },
                },
            },
            orderBy: [
                { date: 'asc' },
                { startTime: 'asc' },
            ],
        });

        return NextResponse.json({ slots });
    } catch (error) {
        console.error('Error fetching time slots:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Create new time slots
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { date, startTime, endTime, duration, staffId, recurring } = body;

        if (!date || !startTime || !duration) {
            return NextResponse.json(
                { error: 'Date, start time, and duration are required' },
                { status: 400 }
            );
        }

        // Validate time format
        const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timeRegex.test(startTime)) {
            return NextResponse.json(
                { error: 'Invalid start time format. Use HH:mm (e.g., 09:00)' },
                { status: 400 }
            );
        }

        if (endTime && !timeRegex.test(endTime)) {
            return NextResponse.json(
                { error: 'Invalid end time format. Use HH:mm (e.g., 17:00)' },
                { status: 400 }
            );
        }

        const appointmentDate = new Date(date);
        appointmentDate.setHours(0, 0, 0, 0);

        // Calculate slots
        const slots: any[] = [];
        const [startHour, startMinute] = startTime.split(':').map(Number);
        let currentTime = new Date(appointmentDate);
        currentTime.setHours(startHour, startMinute, 0, 0);

        const endDateTime = endTime
            ? (() => {
                  const [endH, endM] = endTime.split(':').map(Number);
                  const e = new Date(appointmentDate);
                  e.setHours(endH, endM, 0, 0);
                  return e;
              })()
            : null;

        while (true) {
            const slotStartTime = `${String(currentTime.getHours()).padStart(2, '0')}:${String(currentTime.getMinutes()).padStart(2, '0')}`;
            
            const slotEndTime = new Date(currentTime.getTime() + duration * 60000);
            const slotEndTimeStr = `${String(slotEndTime.getHours()).padStart(2, '0')}:${String(slotEndTime.getMinutes()).padStart(2, '0')}`;

            if (endDateTime && slotEndTime > endDateTime) {
                break;
            }

            slots.push({
                staffId: staffId || null,
                date: new Date(appointmentDate),
                startTime: slotStartTime,
                endTime: slotEndTimeStr,
                duration: parseInt(duration),
                isAvailable: true,
            });

            currentTime = slotEndTime;

            // Safety break to prevent infinite loops
            if (slots.length > 100) {
                break;
            }
        }

        // Create slots in database
        const createdSlots = await prisma.availableTimeSlot.createMany({
            data: slots,
        });

        return NextResponse.json({
            success: true,
            slotsCreated: createdSlots.count,
            message: `Created ${createdSlots.count} time slot(s)`,
        });
    } catch (error: any) {
        console.error('Error creating time slots:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

// Update time slot
export async function PUT(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { id, isAvailable, staffId, date, startTime, endTime } = body;

        if (!id) {
            return NextResponse.json(
                { error: 'Time slot ID is required' },
                { status: 400 }
            );
        }

        const updateData: any = {};
        if (isAvailable !== undefined) updateData.isAvailable = isAvailable;
        if (staffId !== undefined) updateData.staffId = staffId;
        if (date) updateData.date = new Date(date);
        if (startTime) updateData.startTime = startTime;
        if (endTime) updateData.endTime = endTime;

        const updatedSlot = await prisma.availableTimeSlot.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json({
            success: true,
            slot: updatedSlot,
        });
    } catch (error: any) {
        console.error('Error updating time slot:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

// Delete time slot
export async function DELETE(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { error: 'Time slot ID is required' },
                { status: 400 }
            );
        }

        // Check if slot has an appointment
        const slot = await prisma.availableTimeSlot.findUnique({
            where: { id },
            include: {
                appointment: true,
            },
        });

        if (!slot) {
            return NextResponse.json(
                { error: 'Time slot not found' },
                { status: 404 }
            );
        }

        if (slot.appointment) {
            return NextResponse.json(
                { error: 'Cannot delete time slot with an existing appointment' },
                { status: 400 }
            );
        }

        await prisma.availableTimeSlot.delete({
            where: { id },
        });

        return NextResponse.json({
            success: true,
            message: 'Time slot deleted successfully',
        });
    } catch (error: any) {
        console.error('Error deleting time slot:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

