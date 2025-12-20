import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

/**
 * GET /api/admin/doctors/verification
 * Get all doctors pending verification
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status') || 'PENDING';

        const doctors = await prisma.doctor.findMany({
            where: {
                verificationStatus: status,
            },
            include: {
                hospital: {
                    select: {
                        id: true,
                        name: true,
                        city: true,
                    },
                },
                verification: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json({ doctors });
    } catch (error) {
        console.error('Error fetching doctors for verification:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/admin/doctors/verification
 * Create or update doctor verification record
 */
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            doctorId,
            medicalDegreeVerified,
            licenseVerified,
            licenseNumber,
            licenseIssuingAuthority,
            licenseExpiryDate,
            specializationVerified,
            certificationsVerified,
            experienceVerified,
            backgroundCheckCompleted,
            malpracticeInsuranceVerified,
            medicalDegreeDocument,
            licenseDocument,
            certificationDocuments,
            backgroundCheckDocument,
            malpracticeInsuranceDocument,
            reviewNotes,
        } = body;

        if (!doctorId) {
            return NextResponse.json(
                { error: 'Doctor ID is required' },
                { status: 400 }
            );
        }

        // Check if doctor exists
        const doctor = await prisma.doctor.findUnique({
            where: { id: doctorId },
        });

        if (!doctor) {
            return NextResponse.json(
                { error: 'Doctor not found' },
                { status: 404 }
            );
        }

        // Calculate credential score
        const verificationChecks = [
            medicalDegreeVerified,
            licenseVerified,
            specializationVerified,
            certificationsVerified,
            experienceVerified,
            backgroundCheckCompleted,
            malpracticeInsuranceVerified,
        ];
        const verifiedCount = verificationChecks.filter(Boolean).length;
        const credentialScore = Math.round((verifiedCount / verificationChecks.length) * 100);

        // Create or update verification record
        const verification = await prisma.doctorVerification.upsert({
            where: { doctorId },
            create: {
                doctorId,
                medicalDegreeVerified: medicalDegreeVerified || false,
                licenseVerified: licenseVerified || false,
                licenseNumber: licenseNumber || null,
                licenseIssuingAuthority: licenseIssuingAuthority || null,
                licenseExpiryDate: licenseExpiryDate ? new Date(licenseExpiryDate) : null,
                specializationVerified: specializationVerified || false,
                certificationsVerified: certificationsVerified || false,
                experienceVerified: experienceVerified || false,
                backgroundCheckCompleted: backgroundCheckCompleted || false,
                malpracticeInsuranceVerified: malpracticeInsuranceVerified || false,
                medicalDegreeDocument: medicalDegreeDocument || null,
                licenseDocument: licenseDocument || null,
                certificationDocuments: certificationDocuments ? JSON.stringify(certificationDocuments) : null,
                backgroundCheckDocument: backgroundCheckDocument || null,
                malpracticeInsuranceDocument: malpracticeInsuranceDocument || null,
                reviewNotes: reviewNotes || null,
                reviewedBy: session.user?.id || null,
                reviewedAt: new Date(),
                credentialScore,
                status: 'UNDER_REVIEW',
            },
            update: {
                medicalDegreeVerified: medicalDegreeVerified !== undefined ? medicalDegreeVerified : undefined,
                licenseVerified: licenseVerified !== undefined ? licenseVerified : undefined,
                licenseNumber: licenseNumber !== undefined ? licenseNumber : undefined,
                licenseIssuingAuthority: licenseIssuingAuthority !== undefined ? licenseIssuingAuthority : undefined,
                licenseExpiryDate: licenseExpiryDate ? new Date(licenseExpiryDate) : undefined,
                specializationVerified: specializationVerified !== undefined ? specializationVerified : undefined,
                certificationsVerified: certificationsVerified !== undefined ? certificationsVerified : undefined,
                experienceVerified: experienceVerified !== undefined ? experienceVerified : undefined,
                backgroundCheckCompleted: backgroundCheckCompleted !== undefined ? backgroundCheckCompleted : undefined,
                malpracticeInsuranceVerified: malpracticeInsuranceVerified !== undefined ? malpracticeInsuranceVerified : undefined,
                medicalDegreeDocument: medicalDegreeDocument !== undefined ? medicalDegreeDocument : undefined,
                licenseDocument: licenseDocument !== undefined ? licenseDocument : undefined,
                certificationDocuments: certificationDocuments !== undefined ? JSON.stringify(certificationDocuments) : undefined,
                backgroundCheckDocument: backgroundCheckDocument !== undefined ? backgroundCheckDocument : undefined,
                malpracticeInsuranceDocument: malpracticeInsuranceDocument !== undefined ? malpracticeInsuranceDocument : undefined,
                reviewNotes: reviewNotes !== undefined ? reviewNotes : undefined,
                reviewedBy: session.user?.id || null,
                reviewedAt: new Date(),
                credentialScore,
                status: 'UNDER_REVIEW',
            },
        });

        // Update doctor verification status
        await prisma.doctor.update({
            where: { id: doctorId },
            data: {
                verificationStatus: 'UNDER_REVIEW',
                isVerified: false,
            },
        });

        return NextResponse.json({ verification });
    } catch (error) {
        console.error('Error creating/updating doctor verification:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

