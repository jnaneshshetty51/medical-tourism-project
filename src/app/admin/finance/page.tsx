import prisma from "@/lib/prisma";
import Link from "next/link";
import styles from "./finance.module.css";
import { Prisma } from "@prisma/client";

export default async function FinancePage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const params = await searchParams;
    const search = typeof params.search === "string" ? params.search : "";
    const status = typeof params.status === "string" ? params.status : "all";
    const page = typeof params.page === "string" ? parseInt(params.page) : 1;
    const limit = 20;
    const skip = (page - 1) * limit;

    const where: Prisma.PaymentWhereInput = {};

    if (status !== "all") {
        where.status = status;
    }

    if (search) {
        where.OR = [
            { id: { contains: search } },
            { label: { contains: search } },
            { case: { patient: { name: { contains: search } } } },
            { case: { patient: { email: { contains: search } } } },
        ];
    }

    const [payments, totalPayments, stats] = await Promise.all([
        prisma.payment.findMany({
            where,
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
            skip,
            take: limit,
        }),
        prisma.payment.count({ where }),
        prisma.payment.aggregate({
            _sum: {
                amount: true,
            },
            where: {
                status: "SUCCESS",
            },
        }),
        prisma.payment.aggregate({
            _sum: {
                amount: true,
            },
            where: {
                status: "PENDING",
            },
        }),
        prisma.payment.count({
            where: {
                status: "SUCCESS",
            },
        }),
    ]);

    const pendingStats = await prisma.payment.aggregate({
        _sum: {
            amount: true,
        },
        where: {
            status: "PENDING",
        },
    });

    const totalRevenue = stats._sum.amount || 0;
    const pendingAmount = pendingStats._sum.amount || 0;
    const totalPages = Math.ceil(totalPayments / limit);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Payments & Finance</h1>
                <div className={styles.headerActions}>
                    <span className={styles.count}>
                        {totalPayments} transactions
                    </span>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Total Revenue</div>
                    <div className={styles.statValue}>
                        ${totalRevenue.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Pending Payments</div>
                    <div className={`${styles.statValue} ${styles.pending}`}>
                        ${pendingAmount.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Completed Transactions</div>
                    <div className={styles.statValue}>
                        {payments.filter((p) => p.status === "SUCCESS").length}
                    </div>
                </div>
            </div>

            <div className={styles.filters}>
                <form method="get" className={styles.searchForm}>
                    <input
                        type="text"
                        name="search"
                        placeholder="Search by payment ID, label, patient name or email..."
                        defaultValue={search}
                        className={styles.searchInput}
                    />
                    <select
                        name="status"
                        defaultValue={status}
                        className={styles.filterSelect}
                    >
                        <option value="all">All Statuses</option>
                        <option value="PENDING">Pending</option>
                        <option value="SUCCESS">Success</option>
                        <option value="FAILED">Failed</option>
                    </select>
                    <button type="submit" className={styles.filterBtn}>
                        Filter
                    </button>
                    {(search || status !== "all") && (
                        <Link href="/admin/finance" className={styles.clearBtn}>
                            Clear
                        </Link>
                    )}
                </form>
            </div>

            {payments.length === 0 ? (
                <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>💳</div>
                    <h3>No payments found</h3>
                    <p>
                        {search || status !== "all"
                            ? "No payments match your search criteria."
                            : "Payments will appear here once transactions are processed."}
                    </p>
                </div>
            ) : (
                <>
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Payment ID</th>
                                    <th>Label</th>
                                    <th>Case</th>
                                    <th>Patient</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Type</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.map((payment) => (
                                    <tr key={payment.id}>
                                        <td className={styles.mono}>
                                            #{payment.id.slice(0, 8)}
                                        </td>
                                        <td>
                                            <div className={styles.paymentLabel}>
                                                {payment.label || "Payment"}
                                            </div>
                                        </td>
                                        <td>
                                            <Link
                                                href={`/admin/cases/${payment.caseId}`}
                                                className={styles.caseLink}
                                            >
                                                #{payment.caseId.slice(0, 8)}
                                            </Link>
                                        </td>
                                        <td>
                                            <div className={styles.patientName}>
                                                {payment.case.patient?.name ||
                                                    "Unknown"}
                                            </div>
                                            <div className={styles.patientEmail}>
                                                {payment.case.patient?.email}
                                            </div>
                                        </td>
                                        <td className={styles.amount}>
                                            {payment.currency === "USD" ? "$" : ""}
                                            {payment.amount.toLocaleString("en-US", {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}
                                        </td>
                                        <td>
                                            <span
                                                className={`${styles.statusBadge} ${
                                                    styles[`status_${payment.status}`]
                                                }`}
                                            >
                                                {payment.status}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={styles.typeBadge}>
                                                {payment.type || "N/A"}
                                            </span>
                                        </td>
                                        <td className={styles.date}>
                                            {new Date(
                                                payment.createdAt
                                            ).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <Link
                                                href={`/admin/cases/${payment.caseId}`}
                                                className={styles.actionLink}
                                            >
                                                View Case
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div className={styles.pagination}>
                            {page > 1 && (
                                <Link
                                    href={`/admin/finance?page=${page - 1}${
                                        search ? `&search=${search}` : ""
                                    }${status !== "all" ? `&status=${status}` : ""}`}
                                    className={styles.pageBtn}
                                >
                                    Previous
                                </Link>
                            )}
                            <span className={styles.pageInfo}>
                                Page {page} of {totalPages}
                            </span>
                            {page < totalPages && (
                                <Link
                                    href={`/admin/finance?page=${page + 1}${
                                        search ? `&search=${search}` : ""
                                    }${status !== "all" ? `&status=${status}` : ""}`}
                                    className={styles.pageBtn}
                                >
                                    Next
                                </Link>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
