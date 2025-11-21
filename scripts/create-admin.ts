import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    // Create STAFF user
    const staffPassword = await bcrypt.hash('staff123', 10);
    const staff = await prisma.user.upsert({
        where: { email: 'staff@astraveda.com' },
        update: {},
        create: {
            email: 'staff@astraveda.com',
            name: 'Staff User',
            password: staffPassword,
            role: 'STAFF',
        },
    });

    console.log('Created STAFF user:', staff.email);

    // Create SUPER_ADMIN user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@astraveda.com' },
        update: {},
        create: {
            email: 'admin@astraveda.com',
            name: 'Admin User',
            password: adminPassword,
            role: 'SUPER_ADMIN',
        },
    });

    console.log('Created SUPER_ADMIN user:', admin.email);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
