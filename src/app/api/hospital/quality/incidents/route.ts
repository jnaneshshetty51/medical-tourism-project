import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

const INCIDENT_ACTION = 'INCIDENT_REPORT';

function requireHospitalSession(session: any) {
  const hospitalUser = session?.user?.role === 'HOSPITAL';
  return hospitalUser;
}

/**
 * GET /api/hospital/quality/incidents
 * Get all quality incidents for this hospital's cases
 */
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !requireHospitalSession(session)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
      select: { hospitalId: true },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Get all cases for this hospital
    const hospitalCaseIds = await prisma.caseHospitalAssignment.findMany({
      where: { hospitalId: hospitalUser.hospitalId },
      select: { caseId: true },
    });

    const caseIds = hospitalCaseIds.map((a) => a.caseId);

    if (!caseIds.length) {
      return NextResponse.json({ incidents: [] });
    }

    // Fetch incidents from CaseHistory
    const historyRecords = await prisma.caseHistory.findMany({
      where: {
        caseId: { in: caseIds },
        action: INCIDENT_ACTION,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const incidents = historyRecords.map((record) => {
      let parsed: Record<string, any> = {};
      try {
        parsed = record.details ? JSON.parse(record.details) : {};
      } catch {
        parsed = { description: record.details || '' };
      }
      return {
        id: record.id,
        caseId: record.caseId,
        type: parsed.type || 'OTHER',
        severity: parsed.severity || 'LOW',
        description: parsed.description || '',
        status: parsed.status || 'OPEN',
        platformInterventionRequired: parsed.platformInterventionRequired || false,
        createdAt: record.createdAt.toISOString(),
      };
    });

    return NextResponse.json({ incidents });
  } catch (error) {
    console.error('Error fetching quality incidents:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * POST /api/hospital/quality/incidents
 * Report a new quality incident
 */
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !requireHospitalSession(session)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
      select: { hospitalId: true },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const body = await request.json();
    const { caseId, type, severity, description, platformInterventionRequired } = body;

    if (!caseId || !type || !severity || !description) {
      return NextResponse.json(
        { error: 'caseId, type, severity, and description are required' },
        { status: 400 }
      );
    }

    // Verify hospital has access to this case
    const assignment = await prisma.caseHospitalAssignment.findFirst({
      where: { caseId, hospitalId: hospitalUser.hospitalId },
    });

    if (!assignment) {
      return NextResponse.json({ error: 'Case not found or access denied' }, { status: 403 });
    }

    const incidentData = {
      type,
      severity,
      description,
      status: 'OPEN',
      platformInterventionRequired: platformInterventionRequired || false,
    };

    const record = await prisma.caseHistory.create({
      data: {
        caseId,
        action: INCIDENT_ACTION,
        details: JSON.stringify(incidentData),
        performedBy: session.user.id,
      },
    });

    return NextResponse.json({
      incident: {
        id: record.id,
        caseId: record.caseId,
        ...incidentData,
        createdAt: record.createdAt.toISOString(),
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Error reporting quality incident:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
