import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🚀 Creating comprehensive test users...\n');

    const users = [];

    // ============================================
    // ADMIN USERS
    // ============================================
    console.log('📋 Creating ADMIN users...\n');

    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@astraveda.com' },
        update: {},
        create: {
            email: 'admin@astraveda.com',
            name: 'Super Admin',
            password: adminPassword,
            role: 'SUPER_ADMIN',
            emailVerified: new Date(),
            phone: '+911234567890',
        },
    });
    users.push({ ...admin, password: 'admin123', role: 'SUPER_ADMIN' });
    console.log('✅ Created SUPER_ADMIN: admin@astraveda.com / admin123');

    const staffPassword = await bcrypt.hash('staff123', 10);
    const staff = await prisma.user.upsert({
        where: { email: 'staff@astraveda.com' },
        update: {},
        create: {
            email: 'staff@astraveda.com',
            name: 'Staff Member',
            password: staffPassword,
            role: 'STAFF',
            emailVerified: new Date(),
            phone: '+911234567891',
        },
    });
    users.push({ ...staff, password: 'staff123', role: 'STAFF' });
    console.log('✅ Created STAFF: staff@astraveda.com / staff123\n');

    // ============================================
    // PATIENT USERS
    // ============================================
    console.log('👤 Creating PATIENT users...\n');

    const patients = [
        {
            email: 'patient1@test.com',
            name: 'John Doe',
            password: 'patient123',
            phone: '+1234567890',
            country: 'USA',
            city: 'New York',
            gender: 'Male',
            dateOfBirth: new Date('1985-05-15'),
        },
        {
            email: 'patient2@test.com',
            name: 'Sarah Smith',
            password: 'patient123',
            phone: '+1234567891',
            country: 'UK',
            city: 'London',
            gender: 'Female',
            dateOfBirth: new Date('1990-08-22'),
        },
        {
            email: 'patient3@test.com',
            name: 'Ahmed Hassan',
            password: 'patient123',
            phone: '+971501234567',
            country: 'UAE',
            city: 'Dubai',
            gender: 'Male',
            dateOfBirth: new Date('1988-12-10'),
        },
        {
            email: 'patient4@test.com',
            name: 'Maria Garcia',
            password: 'patient123',
            phone: '+34612345678',
            country: 'Spain',
            city: 'Madrid',
            gender: 'Female',
            dateOfBirth: new Date('1992-03-25'),
        },
        {
            email: 'patient5@test.com',
            name: 'David Wilson',
            password: 'patient123',
            phone: '+61412345678',
            country: 'Australia',
            city: 'Sydney',
            gender: 'Male',
            dateOfBirth: new Date('1987-07-18'),
        },
    ];

    for (const patientData of patients) {
        const hashedPassword = await bcrypt.hash(patientData.password, 10);
        const patient = await prisma.user.upsert({
            where: { email: patientData.email },
            update: {},
            create: {
                email: patientData.email,
                name: patientData.name,
                password: hashedPassword,
                role: 'PATIENT',
                emailVerified: new Date(),
                phone: patientData.phone,
                country: patientData.country,
                city: patientData.city,
                gender: patientData.gender,
                dateOfBirth: patientData.dateOfBirth,
                profileCompleted: true,
            },
        });
        users.push({ ...patient, password: patientData.password, role: 'PATIENT' });
        console.log(`✅ Created PATIENT: ${patientData.email} / ${patientData.password} (${patientData.name})`);
    }
    console.log('');

    // ============================================
    // HOSPITAL USERS
    // ============================================
    console.log('🏥 Creating HOSPITAL users...\n');

    const hospitals = [
        {
            email: 'hospital1@test.com',
            name: 'Manipal Hospital Admin',
            password: 'hospital123',
            phone: '+918012345678',
        },
        {
            email: 'hospital2@test.com',
            name: 'Apollo Hospital Admin',
            password: 'hospital123',
            phone: '+918012345679',
        },
        {
            email: 'hospital3@test.com',
            name: 'Fortis Hospital Admin',
            password: 'hospital123',
            phone: '+918012345680',
        },
    ];

    for (const hospitalData of hospitals) {
        const hashedPassword = await bcrypt.hash(hospitalData.password, 10);
        const hospital = await prisma.user.upsert({
            where: { email: hospitalData.email },
            update: {},
            create: {
                email: hospitalData.email,
                name: hospitalData.name,
                password: hashedPassword,
                role: 'HOSPITAL',
                emailVerified: new Date(),
                phone: hospitalData.phone,
            },
        });
        users.push({ ...hospital, password: hospitalData.password, role: 'HOSPITAL' });
        console.log(`✅ Created HOSPITAL: ${hospitalData.email} / ${hospitalData.password} (${hospitalData.name})`);
    }
    console.log('');

    // ============================================
    // SUMMARY
    // ============================================
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 TEST USERS SUMMARY');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');

    // Group by role
    const byRole = users.reduce((acc, user) => {
        if (!acc[user.role]) acc[user.role] = [];
        acc[user.role].push(user);
        return acc;
    }, {} as Record<string, typeof users>);

    // Print by role
    if (byRole.SUPER_ADMIN) {
        console.log('🔴 SUPER_ADMIN:');
        byRole.SUPER_ADMIN.forEach((u) => {
            console.log(`   ${u.email} / ${u.password}`);
        });
        console.log('');
    }

    if (byRole.STAFF) {
        console.log('🟠 STAFF:');
        byRole.STAFF.forEach((u) => {
            console.log(`   ${u.email} / ${u.password}`);
        });
        console.log('');
    }

    if (byRole.HOSPITAL) {
        console.log('🏥 HOSPITAL:');
        byRole.HOSPITAL.forEach((u) => {
            console.log(`   ${u.email} / ${u.password}`);
        });
        console.log('');
    }

    if (byRole.PATIENT) {
        console.log('👤 PATIENT:');
        byRole.PATIENT.forEach((u) => {
            console.log(`   ${u.email} / ${u.password} - ${u.name}`);
        });
        console.log('');
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('📊 Total Users Created:', users.length);
    console.log('');
    console.log('🔗 Login URL: http://localhost:3000/login');
    console.log('');
    console.log('✅ All test users created successfully!');
    console.log('');
}

main()
    .catch((e) => {
        console.error('❌ Error creating test users:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

