import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'admin@astraveda.com';
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.update({
        where: { email },
        data: {
            password: hashedPassword,
        },
    });

    console.log('Updated password for:', user.email);

    // Verify immediately
    const isValid = await bcrypt.compare(password, user.password!);
    console.log('Verification check:', isValid);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
