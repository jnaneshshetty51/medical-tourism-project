import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/doctors - Get all doctors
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

    const { searchParams } = new URL(request.url);
    const specialization = searchParams.get('specialization');
    const isAvailable = searchParams.get('isAvailable');

    const where: any = {
      hospitalId: hospitalUser.hospitalId,
      isActive: true,
    };

    if (specialization) where.specialization = specialization;
    if (isAvailable === 'true') where.isAvailable = true;

    const doctors = await prisma.doctor.findMany({
      where,
      include: {
        caseAssignments: {
          where: { status: 'ASSIGNED' },
          take: 5,
        },
        testimonials: {
          where: { isPublished: true },
          orderBy: { rating: 'desc' },
          take: 5,
        },
        verification: {
          select: {
            status: true,
            credentialScore: true,
            medicalDegreeVerified: true,
            licenseVerified: true,
            specializationVerified: true,
          },
        },
      },
      orderBy: [
        { isFeatured: 'desc' },
        { displayOrder: 'asc' },
      ],
    });

    // Parse JSON fields
    const doctorsWithParsed = doctors.map((doc) => ({
      ...doc,
      certifications: doc.certifications ? JSON.parse(doc.certifications) : [],
      memberships: doc.memberships ? JSON.parse(doc.memberships) : [],
      treatmentTypes: doc.treatmentTypes ? JSON.parse(doc.treatmentTypes) : [],
      languages: doc.languages ? JSON.parse(doc.languages) : [],
      awards: doc.awards ? JSON.parse(doc.awards) : [],
    }));

    return NextResponse.json({ doctors: doctorsWithParsed });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    return NextResponse.json({ error: 'Failed to fetch doctors' }, { status: 500 });
  }
}

// POST /api/hospital/doctors - Create doctor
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
      name,
      email,
      phone,
      photoUrl,
      title,
      specialization,
      subSpecialty,
      medicalDegree,
      university,
      graduationYear,
      licenseNumber,
      yearsExperience,
      certifications,
      memberships,
      treatmentTypes,
      languages,
      bio,
      consultationFee,
      maxCasesPerMonth,
      isFeatured,
    } = data;

    if (!name || !specialization || !medicalDegree) {
      return NextResponse.json(
        { error: 'Name, specialization, and degree are required' },
        { status: 400 }
      );
    }

    const doctor = await prisma.doctor.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        name,
        email,
        phone,
        photoUrl,
        title,
        specialization,
        subSpecialty,
        medicalDegree,
        university,
        graduationYear,
        licenseNumber,
        yearsExperience,
        certifications: certifications ? JSON.stringify(certifications) : null,
        memberships: memberships ? JSON.stringify(memberships) : null,
        treatmentTypes: treatmentTypes ? JSON.stringify(treatmentTypes) : null,
        languages: languages ? JSON.stringify(languages) : null,
        bio,
        consultationFee,
        maxCasesPerMonth: maxCasesPerMonth || 20,
        isFeatured: isFeatured || false,
        // New doctors start with PENDING verification status
        verificationStatus: 'PENDING',
        isVerified: false,
      },
    });

    return NextResponse.json({ doctor }, { status: 201 });
  } catch (error) {
    console.error('Error creating doctor:', error);
    return NextResponse.json({ error: 'Failed to create doctor' }, { status: 500 });
  }
}

