import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const timeRange = searchParams.get('range') || '30d';

        const now = new Date();
        now.setHours(23, 59, 59, 999);

        let startDate: Date;
        let endDate: Date = now;

        switch (timeRange) {
            case 'today':
                startDate = new Date(now);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '7d':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '30d':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '90d':
                startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            default:
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
        }

        // 1. Case Pipeline - Cases by stage
        const cases = await prisma.case.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
            },
            include: {
                quotes: {
                    orderBy: { createdAt: 'asc' },
                },
                payments: {
                    where: { status: 'SUCCESS' },
                    orderBy: { createdAt: 'asc' },
                },
                history: {
                    orderBy: { createdAt: 'asc' },
                },
            },
        });

        const pipelineStages = {
            NEW: 0,
            QUOTE_SHARED: 0,
            IN_PROGRESS: 0,
            CLOSED: 0,
        };

        cases.forEach((c) => {
            if (pipelineStages[c.status as keyof typeof pipelineStages] !== undefined) {
                pipelineStages[c.status as keyof typeof pipelineStages]++;
            }
        });

        // 2. Bottleneck Analysis - Time spent in each stage
        const bottleneckData: {
            stage: string;
            averageDays: number;
            maxDays: number;
            caseCount: number;
            cases: Array<{ id: string; days: number }>;
        }[] = [];

        const stageTransitions: Record<string, number[]> = {};

        cases.forEach((caseItem) => {
            // Use case status transitions from history
            const history = caseItem.history
                .filter((h) => h.action === 'STATUS_CHANGE')
                .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

            let currentStage = caseItem.status;
            let stageStartTime = caseItem.createdAt;

            // Parse status changes from history details
            history.forEach((h) => {
                if (h.details) {
                    try {
                        const details = JSON.parse(h.details);
                        const newStage = details.newStatus || details.status || currentStage;
                        if (newStage !== currentStage) {
                            const daysInStage = Math.floor(
                                (h.createdAt.getTime() - stageStartTime.getTime()) / (1000 * 60 * 60 * 24)
                            );

                            if (!stageTransitions[currentStage]) {
                                stageTransitions[currentStage] = [];
                            }
                            stageTransitions[currentStage].push(daysInStage);

                            currentStage = newStage;
                            stageStartTime = h.createdAt;
                        }
                    } catch (e) {
                        // If details is not JSON, try to extract status from action
                        if (h.action.includes('STATUS')) {
                            // Try to infer from action
                        }
                    }
                }
            });

            // Calculate time in current stage
            const daysInCurrentStage = Math.floor(
                (now.getTime() - stageStartTime.getTime()) / (1000 * 60 * 60 * 24)
            );
            if (!stageTransitions[currentStage]) {
                stageTransitions[currentStage] = [];
            }
            stageTransitions[currentStage].push(daysInCurrentStage);
        });

        Object.entries(stageTransitions).forEach(([stage, days]) => {
            const avgDays = days.reduce((sum, d) => sum + d, 0) / days.length;
            const maxDays = Math.max(...days);
            bottleneckData.push({
                stage,
                averageDays: avgDays,
                maxDays,
                caseCount: days.length,
                cases: [], // Can be populated with specific case details if needed
            });
        });

        // 3. SLA Compliance - Track response times vs SLAs
        const slaCases = await prisma.case.findMany({
            where: {
                hospitalResponseDueAt: { not: null },
                createdAt: { gte: startDate, lte: endDate },
            },
            include: {
                quotes: {
                    orderBy: { createdAt: 'asc' },
                    take: 1,
                },
                hospitalAssignments: {
                    include: {
                        hospital: {
                            select: { name: true },
                        },
                    },
                },
            },
        });

        const slaCompliance = {
            total: slaCases.length,
            compliant: 0,
            violated: 0,
            averageResponseTime: 0,
            violations: [] as Array<{
                caseId: string;
                dueDate: Date;
                actualResponseTime: number;
                violationDays: number;
            }>,
        };

        slaCases.forEach((c) => {
            if (c.hospitalResponseDueAt) {
                const dueDate = c.hospitalResponseDueAt;
                const firstQuote = c.quotes?.[0];
                const actualResponseTime = firstQuote
                    ? Math.floor((firstQuote.createdAt.getTime() - c.createdAt.getTime()) / (1000 * 60 * 60 * 24))
                    : Math.floor((now.getTime() - c.createdAt.getTime()) / (1000 * 60 * 60 * 24));

                const expectedDays = Math.floor((dueDate.getTime() - c.createdAt.getTime()) / (1000 * 60 * 60 * 24));

                if (firstQuote && firstQuote.createdAt <= dueDate) {
                    slaCompliance.compliant++;
                } else if (!firstQuote || firstQuote.createdAt > dueDate) {
                    slaCompliance.violated++;
                    const violationDays = firstQuote
                        ? Math.floor((firstQuote.createdAt.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))
                        : Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));

                    slaCompliance.violations.push({
                        caseId: c.id,
                        dueDate,
                        actualResponseTime,
                        violationDays,
                    });
                }
            }
        });

        slaCompliance.averageResponseTime =
            slaCases.length > 0
                ? slaCases.reduce((sum, c) => {
                    const firstQuote = c.quotes?.[0];
                    return (
                        sum +
                        (firstQuote
                            ? Math.floor((firstQuote.createdAt.getTime() - c.createdAt.getTime()) / (1000 * 60 * 60 * 24))
                            : Math.floor((now.getTime() - c.createdAt.getTime()) / (1000 * 60 * 60 * 24)))
                    );
                }, 0) / slaCases.length
                : 0;

        // 4. Document Processing Time
        const documents = await prisma.document.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
            },
            include: {
                case: {
                    select: { id: true },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        const documentProcessingTimes: number[] = [];
        documents.forEach((doc) => {
            // Calculate time from upload to first view/action (if available)
            // For now, we'll use a simple metric based on document age
            const daysSinceUpload = Math.floor((now.getTime() - doc.createdAt.getTime()) / (1000 * 60 * 60 * 24));
            documentProcessingTimes.push(daysSinceUpload);
        });

        const documentMetrics = {
            totalDocuments: documents.length,
            averageProcessingTime: documentProcessingTimes.length > 0
                ? documentProcessingTimes.reduce((sum, t) => sum + t, 0) / documentProcessingTimes.length
                : 0,
            pendingDocuments: documents.filter((d) => !d.url || d.url === '').length,
            processedDocuments: documents.filter((d) => d.url && d.url !== '').length,
        };

        // 5. Travel Request Resolution Time
        const travelRequests = await prisma.travelRequest.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
            },
            include: {
                travelPlan: {
                    include: {
                        case: {
                            select: { id: true },
                        },
                    },
                },
            },
        });

        const resolutionTimes: number[] = [];
        travelRequests.forEach((tr) => {
            if (tr.status === 'RESOLVED' && tr.updatedAt) {
                const resolutionTime = Math.floor(
                    (tr.updatedAt.getTime() - tr.createdAt.getTime()) / (1000 * 60 * 60 * 24)
                );
                resolutionTimes.push(resolutionTime);
            }
        });

        const travelRequestMetrics = {
            total: travelRequests.length,
            resolved: travelRequests.filter((tr) => tr.status === 'RESOLVED').length,
            pending: travelRequests.filter((tr) => tr.status === 'OPEN').length,
            inProgress: travelRequests.filter((tr) => tr.status === 'IN_PROGRESS').length,
            averageResolutionTime: resolutionTimes.length > 0
                ? resolutionTimes.reduce((sum, t) => sum + t, 0) / resolutionTimes.length
                : 0,
            pendingRequests: travelRequests
                .filter((tr) => tr.status !== 'RESOLVED')
                .map((tr) => ({
                    id: tr.id,
                    caseId: tr.travelPlan?.case?.id || 'N/A',
                    type: tr.type,
                    status: tr.status,
                    daysPending: Math.floor((now.getTime() - tr.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
                    createdAt: tr.createdAt,
                })),
        };

        return NextResponse.json({
            timeRange,
            period: {
                start: startDate.toISOString(),
                end: endDate.toISOString(),
            },
            casePipeline: {
                stages: Object.entries(pipelineStages).map(([stage, count]) => ({
                    stage,
                    count,
                    percentage: cases.length > 0 ? (count / cases.length) * 100 : 0,
                })),
                total: cases.length,
            },
            bottleneckAnalysis: {
                stages: bottleneckData.sort((a, b) => b.averageDays - a.averageDays),
                worstBottleneck: bottleneckData.length > 0
                    ? bottleneckData.reduce((worst, current) =>
                        current.averageDays > worst.averageDays ? current : worst
                    )
                    : null,
            },
            slaCompliance: {
                ...slaCompliance,
                complianceRate: slaCompliance.total > 0
                    ? (slaCompliance.compliant / slaCompliance.total) * 100
                    : 0,
                violations: slaCompliance.violations.slice(0, 10), // Top 10 violations
            },
            documentProcessing: documentMetrics,
            travelRequestResolution: travelRequestMetrics,
        });
    } catch (error) {
        console.error('Error fetching operational metrics:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

