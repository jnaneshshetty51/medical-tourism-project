import prisma from '@/lib/prisma';
import { FinanceStats } from '@/components/finance/FinanceStats';
import { TransactionTable } from '@/components/finance/TransactionTable';

export default async function FinancePage() {
    const payments = await prisma.payment.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
    });

    const totalRevenue = payments
        .filter((p) => p.status === 'SUCCESS')
        .reduce((acc, curr) => acc + curr.amount, 0);

    const pendingPayments = payments
        .filter((p) => p.status === 'PENDING')
        .reduce((acc, curr) => acc + curr.amount, 0);

    // Mock refund data for now as we don't have refunds yet
    const totalRefunds = 0;

    // Serialize dates for client component
    const serializedPayments = payments.map(p => ({
        ...p,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
    }));

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Finance Dashboard</h1>

            <FinanceStats
                totalRevenue={totalRevenue}
                pendingPayments={pendingPayments}
                totalRefunds={totalRefunds}
            />

            <TransactionTable transactions={serializedPayments} />
        </div>
    );
}
