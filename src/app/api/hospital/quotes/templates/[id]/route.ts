import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { requireHospitalSession } from '@/lib/hospital';

/**
 * PUT - Update a quote template
 */
export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { hospitalId } = hospitalContext;
        const { id: templateId } = await params;
        const body = await req.json();
        const { name, template } = body;

        // Get existing templates
        const hospital = await prisma.hospital.findUnique({
            where: { id: hospitalId },
            select: { quoteTemplates: true },
        });

        if (!hospital) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        let templates: any[] = [];
        if (hospital.quoteTemplates) {
            try {
                templates = JSON.parse(hospital.quoteTemplates);
            } catch (e) {
                templates = [];
            }
        }

        // Find and update template
        const templateIndex = templates.findIndex((t: any) => t.id === templateId);
        if (templateIndex === -1) {
            return NextResponse.json({ error: 'Template not found' }, { status: 404 });
        }

        templates[templateIndex] = {
            ...templates[templateIndex],
            name: name || templates[templateIndex].name,
            template: template || templates[templateIndex].template,
            updatedAt: new Date().toISOString(),
        };

        // Update hospital
        await prisma.hospital.update({
            where: { id: hospitalId },
            data: {
                quoteTemplates: JSON.stringify(templates),
            },
        });

        return NextResponse.json({ template: templates[templateIndex] });
    } catch (error) {
        console.error('Error updating quote template:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * DELETE - Delete a quote template
 */
export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { hospitalId } = hospitalContext;
        const { id: templateId } = await params;

        // Get existing templates
        const hospital = await prisma.hospital.findUnique({
            where: { id: hospitalId },
            select: { quoteTemplates: true },
        });

        if (!hospital) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        let templates: any[] = [];
        if (hospital.quoteTemplates) {
            try {
                templates = JSON.parse(hospital.quoteTemplates);
            } catch (e) {
                templates = [];
            }
        }

        // Remove template
        templates = templates.filter((t: any) => t.id !== templateId);

        // Update hospital
        await prisma.hospital.update({
            where: { id: hospitalId },
            data: {
                quoteTemplates: JSON.stringify(templates),
            },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting quote template:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

