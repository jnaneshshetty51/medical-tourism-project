import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { getTravelCoordinationStatus, updateTravelCoordinationStatus } from '@/lib/travel-handoff';

/**
 * GET /api/admin/cases/[id]/travel-coordination
 * Get travel coordination status for a case
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const status = await getTravelCoordinationStatus(id);

        return NextResponse.json(status);
    } catch (error) {
        console.error('Error fetching travel coordination:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/admin/cases/[id]/travel-coordination
 * Update travel coordination details
 */
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();

        const updates: any = {};

        // TravelPlan updates
        if (body.visaStatus) updates.visaStatus = body.visaStatus;
        if (body.flightStatus) updates.flightStatus = body.flightStatus;
        if (body.hotelStatus) updates.hotelStatus = body.hotelStatus;
        if (body.airportPickupStatus) updates.airportPickupStatus = body.airportPickupStatus;

        // TravelCoordination updates
        if (body.arrivalDate) updates.arrivalDate = new Date(body.arrivalDate);
        if (body.departureDate) updates.departureDate = new Date(body.departureDate);
        if (body.arrivalFlightNo) {
            const coordination = await prisma.travelCoordination.findUnique({
                where: { caseId: id },
            });
            if (coordination) {
                await prisma.travelCoordination.update({
                    where: { id: coordination.id },
                    data: { arrivalFlightNo: body.arrivalFlightNo },
                });
            }
        }
        if (body.arrivalAirport) {
            const coordination = await prisma.travelCoordination.findUnique({
                where: { caseId: id },
            });
            if (coordination) {
                await prisma.travelCoordination.update({
                    where: { id: coordination.id },
                    data: { arrivalAirport: body.arrivalAirport },
                });
            }
        }
        if (body.hotelName) updates.hotelName = body.hotelName;
        if (body.hotelCheckIn) updates.hotelCheckIn = new Date(body.hotelCheckIn);
        if (body.hotelCheckOut) updates.hotelCheckOut = new Date(body.hotelCheckOut);
        if (body.hotelAddress) {
            const coordination = await prisma.travelCoordination.findUnique({
                where: { caseId: id },
            });
            if (coordination) {
                await prisma.travelCoordination.update({
                    where: { id: coordination.id },
                    data: { hotelAddress: body.hotelAddress },
                });
            }
        }
        if (body.hotelConfirmation) {
            const coordination = await prisma.travelCoordination.findUnique({
                where: { caseId: id },
            });
            if (coordination) {
                await prisma.travelCoordination.update({
                    where: { id: coordination.id },
                    data: { hotelConfirmation: body.hotelConfirmation },
                });
            }
        }
        if (body.pickupArranged !== undefined) updates.pickupArranged = body.pickupArranged;
        if (body.pickupDriver) {
            const coordination = await prisma.travelCoordination.findUnique({
                where: { caseId: id },
            });
            if (coordination) {
                await prisma.travelCoordination.update({
                    where: { id: coordination.id },
                    data: { pickupDriver: body.pickupDriver },
                });
            }
        }
        if (body.visaApprovalDate) updates.visaApprovalDate = new Date(body.visaApprovalDate);

        await updateTravelCoordinationStatus(id, updates);

        // Create history entry
        await prisma.caseHistory.create({
            data: {
                caseId: id,
                action: 'TRAVEL_COORDINATION_UPDATED',
                details: 'Travel coordination details updated by admin',
                performedBy: session.user?.id || 'system',
            },
        });

        return NextResponse.json({ success: true, message: 'Travel coordination updated successfully' });
    } catch (error) {
        console.error('Error updating travel coordination:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

