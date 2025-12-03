import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const admin = await prisma.user.update({
        where: { email: 'admin@astraveda.com' },
        data: {
            emailVerified: new Date(),
        },
    });

    console.log('Verified admin user:', admin.email);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
