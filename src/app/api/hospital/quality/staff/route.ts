import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/quality/staff - Get medical staff credentials
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const staff = await prisma.medicalStaffCredential.findMany({
      where: { hospitalId: hospitalUser.hospitalId },
      orderBy: [
        { displayOrder: 'asc' },
        { yearsExperience: 'desc' },
      ],
    });

    // Parse JSON fields
    const staffWithParsed = staff.map((s) => ({
      ...s,
      certifications: s.certifications ? JSON.parse(s.certifications) : [],
      specializations: s.specializations ? JSON.parse(s.specializations) : [],
      awards: s.awards ? JSON.parse(s.awards) : [],
      languages: s.languages ? JSON.parse(s.languages) : [],
    }));

    return NextResponse.json({ staff: staffWithParsed });
  } catch (error) {
    console.error('Error fetching staff:', error);
    return NextResponse.json({ error: 'Failed to fetch staff' }, { status: 500 });
  }
}

// POST /api/hospital/quality/staff - Add staff credential
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const data = await request.json();

    const {
      staffName,
      staffRole,
      specialization,
      photoUrl,
      medicalDegree,
      university,
      graduationYear,
      certifications,
      yearsExperience,
      specializations,
      publications,
      awards,
      languages,
      bio,
      displayOnProfile,
    } = data;

    if (!staffName || !staffRole || !specialization || !medicalDegree) {
      return NextResponse.json(
        { error: 'Name, role, specialization, and degree are required' },
        { status: 400 }
      );
    }

    const credential = await prisma.medicalStaffCredential.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        staffName,
        staffRole,
        specialization,
        photoUrl,
        medicalDegree,
        university,
        graduationYear,
        certifications: certifications ? JSON.stringify(certifications) : null,
        yearsExperience,
        specializations: specializations ? JSON.stringify(specializations) : null,
        publications: publications || 0,
        awards: awards ? JSON.stringify(awards) : null,
        languages: languages ? JSON.stringify(languages) : null,
        bio,
        displayOnProfile: displayOnProfile !== false,
      },
    });

    return NextResponse.json({ credential }, { status: 201 });
  } catch (error) {
    console.error('Error adding staff credential:', error);
    return NextResponse.json(
      { error: 'Failed to add staff credential' },
      { status: 500 }
    );
  }
}

