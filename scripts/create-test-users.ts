import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    // Create PATIENT user
    const patientPassword = await bcrypt.hash('patient123', 10);
    const patient = await prisma.user.upsert({
        where: { email: 'patient@test.com' },
        update: {},
        create: {
            email: 'patient@test.com',
            name: 'Test Patient',
            password: patientPassword,
            role: 'PATIENT',
            emailVerified: new Date(), // Auto-verify for testing
            phone: '+1234567890',
            country: 'USA',
            city: 'New York',
        },
    });

    console.log('✅ Created PATIENT user:');
    console.log('   Email: patient@test.com');
    console.log('   Password: patient123');
    console.log('   Role: PATIENT');
    console.log('   ID:', patient.id);
    console.log('');

    // Create HOSPITAL user
    const hospitalPassword = await bcrypt.hash('hospital123', 10);
    const hospitalUser = await prisma.user.upsert({
        where: { email: 'hospital@test.com' },
        update: {},
        create: {
            email: 'hospital@test.com',
            name: 'Test Hospital User',
            password: hospitalPassword,
            role: 'HOSPITAL',
            emailVerified: new Date(), // Auto-verify for testing
            phone: '+1234567891',
        },
    });

    console.log('✅ Created HOSPITAL user:');
    console.log('   Email: hospital@test.com');
    console.log('   Password: hospital123');
    console.log('   Role: HOSPITAL');
    console.log('   ID:', hospitalUser.id);
    console.log('');
    console.log('ℹ️  Note: Hospital user created. You can link this user to a hospital');
    console.log('   via the admin panel at /admin/hospitals if needed.');
    console.log('');

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 TEST CREDENTIALS SUMMARY');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('👤 PATIENT LOGIN:');
    console.log('   Email:    patient@test.com');
    console.log('   Password: patient123');
    console.log('   URL:      http://localhost:3000/login');
    console.log('   Dashboard: http://localhost:3000/patient/dashboard');
    console.log('');
    console.log('🏥 HOSPITAL LOGIN:');
    console.log('   Email:    hospital@test.com');
    console.log('   Password: hospital123');
    console.log('   URL:      http://localhost:3000/login');
    console.log('   Dashboard: http://localhost:3000/hospital/dashboard');
    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

main()
    .catch((e) => {
        console.error('❌ Error creating test users:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
