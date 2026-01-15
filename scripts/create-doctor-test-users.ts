import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🚀 Creating doctor test users...\n');

    // First, ensure we have hospitals to link doctors to
    let hospital1 = await prisma.hospital.findFirst({
        where: { slug: 'manipal-hospital' },
    });

    let hospital2 = await prisma.hospital.findFirst({
        where: { slug: 'apollo-hospital' },
    });

    let hospital3 = await prisma.hospital.findFirst({
        where: { slug: 'fortis-hospital' },
    });

    // Create hospitals if they don't exist
    if (!hospital1) {
        hospital1 = await prisma.hospital.create({
            data: {
                name: 'Manipal Hospital',
                slug: 'manipal-hospital',
                city: 'Bangalore',
            },
        });
        console.log('✅ Created hospital: Manipal Hospital');
    }

    if (!hospital2) {
        hospital2 = await prisma.hospital.create({
            data: {
                name: 'Apollo Hospital',
                slug: 'apollo-hospital',
                city: 'Delhi',
            },
        });
        console.log('✅ Created hospital: Apollo Hospital');
    }

    if (!hospital3) {
        hospital3 = await prisma.hospital.create({
            data: {
                name: 'Fortis Hospital',
                slug: 'fortis-hospital',
                city: 'Mumbai',
            },
        });
        console.log('✅ Created hospital: Fortis Hospital');
    }

    // Doctor test users
    const doctors = [
        {
            email: 'doctor1@test.com',
            name: 'Dr. Rajesh Kumar',
            password: 'doctor123',
            phone: '+919876543210',
            hospital: hospital1,
            specialization: 'CARDIOLOGY',
            medicalDegree: 'MBBS, MD',
            title: 'Dr.',
            yearsExperience: 15,
        },
        {
            email: 'doctor2@test.com',
            name: 'Dr. Priya Sharma',
            password: 'doctor123',
            phone: '+919876543211',
            hospital: hospital2,
            specialization: 'ORTHOPEDIC',
            medicalDegree: 'MBBS, MS',
            title: 'Dr.',
            yearsExperience: 12,
        },
        {
            email: 'doctor3@test.com',
            name: 'Dr. Amit Patel',
            password: 'doctor123',
            phone: '+919876543212',
            hospital: hospital3,
            specialization: 'ONCOLOGY',
            medicalDegree: 'MBBS, MD',
            title: 'Dr.',
            yearsExperience: 18,
        },
        {
            email: 'doctor4@test.com',
            name: 'Dr. Anjali Mehta',
            password: 'doctor123',
            phone: '+919876543213',
            hospital: hospital1,
            specialization: 'NEUROSURGERY',
            medicalDegree: 'MBBS, MCh',
            title: 'Dr.',
            yearsExperience: 20,
        },
        {
            email: 'doctor5@test.com',
            name: 'Dr. Vikram Singh',
            password: 'doctor123',
            phone: '+919876543214',
            hospital: hospital2,
            specialization: 'PLASTIC_SURGERY',
            medicalDegree: 'MBBS, MCh',
            title: 'Dr.',
            yearsExperience: 14,
        },
    ];

    const createdDoctors = [];

    for (const doctorData of doctors) {
        // Create or update User
        const hashedPassword = await bcrypt.hash(doctorData.password, 10);
        const user = await prisma.user.upsert({
            where: { email: doctorData.email },
            update: {
                password: hashedPassword,
                role: 'DOCTOR',
                emailVerified: new Date(),
            },
            create: {
                email: doctorData.email,
                name: doctorData.name,
                password: hashedPassword,
                role: 'DOCTOR',
                emailVerified: new Date(),
                phone: doctorData.phone,
            },
        });

        // Find existing doctor or create new one
        let doctor = await prisma.doctor.findFirst({
            where: { userId: user.id },
        });

        if (doctor) {
            // Update existing doctor
            doctor = await prisma.doctor.update({
                where: { id: doctor.id },
                data: {
                    name: doctorData.name,
                    email: doctorData.email,
                    phone: doctorData.phone,
                    specialization: doctorData.specialization,
                    medicalDegree: doctorData.medicalDegree,
                    title: doctorData.title,
                    yearsExperience: doctorData.yearsExperience,
                    isActive: true,
                    isAvailable: true,
                    isVerified: true,
                    verificationStatus: 'VERIFIED',
                },
            });
        } else {
            // Create new doctor
            doctor = await prisma.doctor.create({
                data: {
                    hospitalId: doctorData.hospital.id,
                    userId: user.id,
                    name: doctorData.name,
                    email: doctorData.email,
                    phone: doctorData.phone,
                    specialization: doctorData.specialization,
                    medicalDegree: doctorData.medicalDegree,
                    title: doctorData.title,
                    yearsExperience: doctorData.yearsExperience,
                    isActive: true,
                    isAvailable: true,
                    isVerified: true,
                    verificationStatus: 'VERIFIED',
                    bio: `Experienced ${doctorData.specialization} specialist with ${doctorData.yearsExperience} years of practice.`,
                    languages: JSON.stringify(['English', 'Hindi']),
                    treatmentTypes: JSON.stringify([doctorData.specialization]),
                },
            });
        }

        createdDoctors.push({
            ...doctor,
            email: doctorData.email,
            password: doctorData.password,
            hospital: doctorData.hospital.name,
        });

        console.log(
            `✅ Created DOCTOR: ${doctorData.email} / ${doctorData.password} (${doctorData.name}) - ${doctorData.hospital.name}`
        );
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 DOCTOR TEST USERS SUMMARY');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');

    createdDoctors.forEach((doctor) => {
        console.log(`👨‍⚕️  ${doctor.name}`);
        console.log(`   Email:    ${doctor.email}`);
        console.log(`   Password: ${doctor.password}`);
        console.log(`   Hospital: ${doctor.hospital}`);
        console.log(`   Specialty: ${doctor.specialization}`);
        console.log('');
    });

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('📱 Mobile Doctor App Login:');
    console.log('   Use any of the above credentials to login');
    console.log('   API URL: Set EXPO_PUBLIC_API_URL environment variable');
    console.log('   Default: http://localhost:3001');
    console.log('');
    console.log('✅ All doctor test users created successfully!');
    console.log('');
}

main()
    .catch((e) => {
        console.error('❌ Error creating doctor test users:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
