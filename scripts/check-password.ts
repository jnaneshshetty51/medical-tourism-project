import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'admin@astraveda.com';
    const password = 'admin123';

    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        console.log('User not found');
        return;
    }

    console.log('User found:', user.email);
    console.log('Email verified:', user.emailVerified);
    console.log('Stored hash:', user.password);

    if (user.password) {
        const isValid = await bcrypt.compare(password, user.password);
        console.log('Password valid:', isValid);
    } else {
        console.log('No password set');
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
