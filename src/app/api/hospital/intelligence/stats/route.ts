import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET intelligence stats for a hospital
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'HOSPITAL') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital ID from session
        const hospitalMembership = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalMembership) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const hospitalId = hospitalMembership.hospitalId;

        // Get total competitors
        const totalCompetitors = await prisma.competitorHospital.count({
            where: { hospitalId },
        });

        // Get critical threats
        const criticalThreats = await prisma.competitorHospital.count({
            where: {
                hospitalId,
                threatLevel: 'CRITICAL',
            },
        });

        // Get win/loss records for win rate calculation
        const winLossRecords = await prisma.winLossRecord.findMany({
            where: {
                hospitalId,
                outcome: { in: ['WON', 'LOST'] },
            },
        });

        const totalDecided = winLossRecords.length;
        const wonCount = winLossRecords.filter((r) => r.outcome === 'WON').length;
        const winRate = totalDecided > 0 ? (wonCount / totalDecided) * 100 : 0;

        // Calculate average price difference
        const recordsWithPricing = winLossRecords.filter(
            (r) => r.quoteAmount && r.competitorAmount
        );
        
        let avgPriceDiff = 0;
        if (recordsWithPricing.length > 0) {
            const totalPriceDiff = recordsWithPricing.reduce((sum, record) => {
                const diff = ((record.quoteAmount! - record.competitorAmount!) / record.competitorAmount!) * 100;
                return sum + diff;
            }, 0);
            avgPriceDiff = totalPriceDiff / recordsWithPricing.length;
        }

        const stats = {
            totalCompetitors,
            criticalThreats,
            winRate,
            avgPriceDiff,
        };

        return NextResponse.json({ stats });
    } catch (error) {
        console.error('Error fetching intelligence stats:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

