import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { requireHospitalSession } from '@/lib/hospital';

/**
 * GET - Export conversation as JSON or CSV
 */
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { searchParams } = new URL(req.url);
        const caseId = searchParams.get('caseId');
        const format = searchParams.get('format') || 'json'; // json or csv

        if (!caseId) {
            return NextResponse.json({ error: 'caseId is required' }, { status: 400 });
        }

        // Verify hospital has access to this case
        const assignment = await prisma.caseHospitalAssignment.findFirst({
            where: {
                caseId,
                hospitalId: hospitalContext.hospitalId,
            },
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                user: {
                                    select: {
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Case not found or access denied' }, { status: 404 });
        }

        // Get all messages for this case
        const messages = await prisma.message.findMany({
            where: { caseId },
            include: {
                sender: {
                    select: {
                        name: true,
                        email: true,
                        role: true,
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });

        const caseInfo = {
            caseId: assignment.case.id,
            treatmentType: assignment.case.treatmentType,
            patientName: assignment.case.patient.user.name,
            patientEmail: assignment.case.patient.user.email,
            exportDate: new Date().toISOString(),
            exportedBy: session.user?.email,
            totalMessages: messages.length,
        };

        if (format === 'csv') {
            // Generate CSV
            const csvRows = [
                // Header
                ['Case ID', 'Treatment Type', 'Patient', 'Date', 'Sender', 'Role', 'Message', 'Attachments'].join(','),
                // Data rows
                ...messages.map(msg => {
                    const attachments = msg.attachments ? JSON.parse(msg.attachments) : [];
                    const attachmentNames = attachments.map((a: any) => a.name).join('; ');
                    return [
                        `"${caseInfo.caseId}"`,
                        `"${caseInfo.treatmentType || ''}"`,
                        `"${caseInfo.patientName || caseInfo.patientEmail}"`,
                        `"${new Date(msg.createdAt).toISOString()}"`,
                        `"${msg.sender.name || msg.sender.email}"`,
                        `"${msg.sender.role}"`,
                        `"${msg.content.replace(/"/g, '""')}"`,
                        `"${attachmentNames}"`,
                    ].join(',');
                }),
            ];

            const csv = csvRows.join('\n');
            const buffer = Buffer.from(csv, 'utf-8');

            return new NextResponse(buffer, {
                headers: {
                    'Content-Type': 'text/csv; charset=utf-8',
                    'Content-Disposition': `attachment; filename="conversation-${caseId.slice(0, 8)}-${Date.now()}.csv"`,
                },
            });
        } else {
            // Generate JSON
            const exportData = {
                caseInfo,
                messages: messages.map(msg => ({
                    id: msg.id,
                    content: msg.content,
                    sender: {
                        name: msg.sender.name,
                        email: msg.sender.email,
                        role: msg.sender.role,
                    },
                    attachments: msg.attachments ? JSON.parse(msg.attachments) : [],
                    createdAt: msg.createdAt,
                    isRead: msg.isRead,
                })),
            };

            return NextResponse.json(exportData, {
                headers: {
                    'Content-Disposition': `attachment; filename="conversation-${caseId.slice(0, 8)}-${Date.now()}.json"`,
                },
            });
        }
    } catch (error) {
        console.error('Error exporting conversation:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

