import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { v4 as uuidv4 } from 'uuid';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            include: { referrals: true }
        });

        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        // Generate code if not exists
        let code = user.referralCode;
        if (!code) {
            code = uuidv4().substring(0, 8).toUpperCase();
            await prisma.user.update({
                where: { id: user.id },
                data: { referralCode: code }
            });
        }

        const stats = {
            total: user.referrals.length,
            pending: user.referrals.filter(r => r.status === 'PENDING').length,
            completed: user.referrals.filter(r => r.status === 'COMPLETED').length,
            rewards: user.referrals.reduce((sum, r) => sum + r.reward, 0)
        };

        return NextResponse.json({ code, stats });
    } catch (error) {
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
