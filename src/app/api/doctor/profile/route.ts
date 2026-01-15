import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from 'bcryptjs';

// GET doctor profile
export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify user is a doctor
        if (session.user.role !== 'DOCTOR') {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        // Get user info
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                preferredLanguage: true,
            },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Get doctor profile
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            include: {
                hospital: {
                    select: {
                        id: true,
                        name: true,
                        city: true,
                    },
                },
            },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        return NextResponse.json({
            profile: {
                user,
                doctor,
            },
        });
    } catch (error) {
        console.error('Error fetching doctor profile:', error);
        return NextResponse.json(
            { error: 'Failed to fetch profile' },
            { status: 500 }
        );
    }
}

// PATCH update doctor profile
export async function PATCH(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify user is a doctor
        if (session.user.role !== 'DOCTOR') {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const {
            // User fields
            name,
            phone,
            password,
            preferredLanguage,
            // Doctor fields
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
            consultationCurrency,
            acceptsNewPatients,
        } = body;

        // Validation
        if (name !== undefined && (!name || name.length < 2)) {
            return NextResponse.json(
                { error: 'Name must be at least 2 characters long' },
                { status: 400 }
            );
        }

        if (password !== undefined && password.length < 6) {
            return NextResponse.json(
                { error: 'Password must be at least 6 characters long' },
                { status: 400 }
            );
        }

        if (specialization !== undefined && !specialization) {
            return NextResponse.json(
                { error: 'Specialization is required' },
                { status: 400 }
            );
        }

        if (yearsExperience !== undefined && yearsExperience < 0) {
            return NextResponse.json(
                { error: 'Years of experience must be a positive number' },
                { status: 400 }
            );
        }

        // Update user fields
        const userUpdateData: any = {};
        if (name !== undefined) userUpdateData.name = name;
        if (phone !== undefined) userUpdateData.phone = phone;
        if (preferredLanguage !== undefined) userUpdateData.preferredLanguage = preferredLanguage;
        if (password) {
            userUpdateData.password = await bcrypt.hash(password, 10);
        }

        if (Object.keys(userUpdateData).length > 0) {
            await prisma.user.update({
                where: { id: session.user.id },
                data: userUpdateData,
            });
        }

        // Update doctor fields
        const doctorUpdateData: any = {};
        if (photoUrl !== undefined) doctorUpdateData.photoUrl = photoUrl;
        if (title !== undefined) doctorUpdateData.title = title;
        if (specialization !== undefined) doctorUpdateData.specialization = specialization;
        if (subSpecialty !== undefined) doctorUpdateData.subSpecialty = subSpecialty;
        if (medicalDegree !== undefined) doctorUpdateData.medicalDegree = medicalDegree;
        if (university !== undefined) doctorUpdateData.university = university;
        if (graduationYear !== undefined) doctorUpdateData.graduationYear = graduationYear;
        if (licenseNumber !== undefined) doctorUpdateData.licenseNumber = licenseNumber;
        if (yearsExperience !== undefined) doctorUpdateData.yearsExperience = yearsExperience;
        if (certifications !== undefined) doctorUpdateData.certifications = JSON.stringify(certifications);
        if (memberships !== undefined) doctorUpdateData.memberships = JSON.stringify(memberships);
        if (treatmentTypes !== undefined) doctorUpdateData.treatmentTypes = JSON.stringify(treatmentTypes);
        if (languages !== undefined) doctorUpdateData.languages = JSON.stringify(languages);
        if (bio !== undefined) doctorUpdateData.bio = bio;
        if (consultationFee !== undefined) doctorUpdateData.consultationFee = consultationFee;
        if (consultationCurrency !== undefined) doctorUpdateData.consultationCurrency = consultationCurrency;
        if (acceptsNewPatients !== undefined) doctorUpdateData.acceptsNewPatients = acceptsNewPatients;

        const doctor = await prisma.doctor.updateMany({
            where: { userId: session.user.id },
            data: doctorUpdateData,
        });

        if (doctor.count === 0) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Fetch updated profile
        const updatedUser = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                preferredLanguage: true,
            },
        });

        const updatedDoctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            include: {
                hospital: {
                    select: {
                        id: true,
                        name: true,
                        city: true,
                    },
                },
            },
        });

        return NextResponse.json({
            profile: {
                user: updatedUser,
                doctor: updatedDoctor,
            },
            success: true,
        });
    } catch (error) {
        console.error('Error updating doctor profile:', error);
        return NextResponse.json(
            { error: 'Failed to update profile' },
            { status: 500 }
        );
    }
}
