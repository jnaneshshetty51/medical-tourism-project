/**
 * Creates the default SUPER_ADMIN user.
 * Run once: npx ts-node --skip-project --compiler-options '{"module":"CommonJS"}' prisma/seed-admin.ts
 * Or:       npx tsx prisma/seed-admin.ts
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'admin@astraveda.com';
    const password = 'Admin@123456';     // change after first login
    const name = 'Super Admin';

    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
        console.log(`Admin user already exists (id: ${existing.id})`);
        console.log('To reset the password, delete the user and re-run this script.');
        return;
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            name,
            email,
            password: hashed,
            role: 'SUPER_ADMIN',
            emailVerified: new Date(),
        },
    });

    console.log('✅  Admin user created');
    console.log('    Email   :', email);
    console.log('    Password:', password);
    console.log('    ID      :', user.id);
    console.log('\n⚠️  Change the password after first login!');
}

main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
