import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { requireHospitalSession } from '@/lib/hospital';

/**
 * GET - Fetch all quote templates for the hospital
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

        const { hospitalId } = hospitalContext;

        // Get templates from hospital's templates field (JSON)
        const hospital = await prisma.hospital.findUnique({
            where: { id: hospitalId },
            select: { quoteTemplates: true },
        });

        let templates: any[] = [];
        if (hospital?.quoteTemplates) {
            try {
                templates = JSON.parse(hospital.quoteTemplates);
            } catch (e) {
                templates = [];
            }
        }

        return NextResponse.json({ templates });
    } catch (error) {
        console.error('Error fetching quote templates:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * POST - Create a new quote template
 */
export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { hospitalId } = hospitalContext;
        const body = await req.json();
        const { name, template } = body;

        if (!name || !template) {
            return NextResponse.json(
                { error: 'Name and template are required' },
                { status: 400 }
            );
        }

        // Get existing templates
        const hospital = await prisma.hospital.findUnique({
            where: { id: hospitalId },
            select: { quoteTemplates: true },
        });

        let templates: any[] = [];
        if (hospital?.quoteTemplates) {
            try {
                templates = JSON.parse(hospital.quoteTemplates);
            } catch (e) {
                templates = [];
            }
        }

        // Add new template
        const newTemplate = {
            id: `template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name,
            template,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        templates.push(newTemplate);

        // Update hospital with new templates
        await prisma.hospital.update({
            where: { id: hospitalId },
            data: {
                quoteTemplates: JSON.stringify(templates),
            },
        });

        return NextResponse.json({ template: newTemplate }, { status: 201 });
    } catch (error) {
        console.error('Error creating quote template:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

