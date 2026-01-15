import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const date = searchParams.get('date');
        const staffId = searchParams.get('staffId');

        if (!date) {
            return NextResponse.json({ error: 'Date is required' }, { status: 400 });
        }

        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const where: any = {
            date: {
                gte: startOfDay,
                lte: endOfDay,
            },
            isAvailable: true,
        };

        if (staffId) {
            where.staffId = staffId;
        }

        const slots = await prisma.availableTimeSlot.findMany({
            where,
            orderBy: {
                startTime: 'asc',
            },
            select: {
                id: true,
                startTime: true,
                endTime: true,
                duration: true,
                isAvailable: true,
                date: true,
            },
        });

        // Format slots for frontend
        const formattedSlots = slots.map(slot => ({
            id: slot.id,
            startTime: slot.startTime,
            endTime: slot.endTime,
            duration: slot.duration,
            isAvailable: slot.isAvailable,
        }));

        return NextResponse.json({ slots: formattedSlots });
    } catch (error) {
        console.error('Error fetching available slots:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

