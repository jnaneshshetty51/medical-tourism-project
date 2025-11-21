import prisma from "@/lib/prisma";
import Link from "next/link";
import styles from "./cases.module.css";
import { Prisma } from "@prisma/client";

export default async function CasesPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const params = await searchParams;
    const search = typeof params.search === "string" ? params.search : "";
    const status = typeof params.status === "string" ? params.status : "all";
    const assignedTo = typeof params.assignedTo === "string" ? params.assignedTo : "all";
    const page = typeof params.page === "string" ? parseInt(params.page) : 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const where: Prisma.CaseWhereInput = {};

    if (status !== "all") {
        where.status = status;
    }

    if (assignedTo !== "all") {
        where.assignedToId = assignedTo;
    }

    if (search) {
        where.OR = [
            { id: { contains: search } },
            { treatmentType: { contains: search } },
            { destinationCity: { contains: search } },
            {
                patient: {
                    OR: [
                        { name: { contains: search } },
                        { email: { contains: search } },
                    ],
                },
            },
        ];
    }

    // Fetch data in parallel
    const [cases, totalCases, staffUsers] = await Promise.all([
        prisma.case.findMany({
            where,
            include: {
                patient: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
                assignedTo: {
                    select: {
                        name: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
            skip,
            take: limit,
        }),
        prisma.case.count({ where }),
        prisma.user.findMany({
            where: {
                role: { in: ["STAFF", "SUPER_ADMIN"] },
            },
            select: {
                id: true,
                name: true,
            },
        }),
    ]);

    const totalPages = Math.ceil(totalCases / limit);

    // Build export URL
    const exportUrl = `/api/admin/cases/export?search=${search}&status=${status}&assignedTo=${assignedTo}`;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Case Management</h1>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <a href={exportUrl} className={styles.exportBtn} target="_blank" rel="noopener noreferrer">
                        Export CSV
                    </a>
                    <Link href="/admin/cases/new" className={styles.createBtn}>
                        + New Case
                    </Link>
                </div>
            </div>

            <div className={styles.filters}>
                <form className={styles.searchForm}>
                    <input
                        type="text"
                        name="search"
                        placeholder="Search by ID, treatment, or city..."
                        defaultValue={search}
                        className={styles.searchInput}
                    />
                    <select
                        name="status"
                        defaultValue={status}
                        className={styles.filterSelect}
                    >
                        <option value="all">All Statuses</option>
                        <option value="NEW">New</option>
                        <option value="QUOTE_SHARED">Quote Shared</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="CLOSED">Closed</option>
                    </select>
                    <select
                        name="assignedTo"
                        defaultValue={assignedTo}
                        className={styles.filterSelect}
                    >
                        <option value="all">All Staff</option>
                        {staffUsers.map((user) => (
                            <option key={user.id} value={user.id}>
                                {user.name || "Unknown"}
                            </option>
                        ))}
                    </select>
                    <button type="submit" className={styles.filterBtn}>Filter</button>
                </form>
            </div>

            {cases.length === 0 ? (
                <div className={styles.empty}>No cases found matching your criteria.</div>
            ) : (
                <>
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Case ID</th>
                                    <th>Patient</th>
                                    <th>Treatment</th>
                                    <th>Destination</th>
                                    <th>Status</th>
                                    <th>Assigned To</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cases.map((c) => (
                                    <tr key={c.id}>
                                        <td>#{c.id.slice(0, 8)}</td>
                                        <td>
                                            <div className={styles.patientName}>{c.patient?.name || "Unknown"}</div>
                                            <div className={styles.patientEmail}>{c.patient?.email}</div>
                                        </td>
                                        <td>{c.treatmentType || "-"}</td>
                                        <td>{c.destinationCity || "-"}</td>
                                        <td>
                                            <span className={`${styles.statusBadge} ${styles[`status_${c.status}`]}`}>
                                                {c.status}
                                            </span>
                                        </td>
                                        <td>{c.assignedTo?.name || "Unassigned"}</td>
                                        <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <Link href={`/admin/cases/${c.id}`} className={styles.actionBtn}>
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className={styles.pagination}>
                        <div className={styles.pageInfo}>
                            Showing {skip + 1} to {Math.min(skip + limit, totalCases)} of {totalCases} results
                        </div>
                        <div className={styles.pageControls}>
                            <Link
                                href={`/admin/cases?page=${page - 1}&search=${search}&status=${status}&assignedTo=${assignedTo}`}
                                className={`${styles.pageBtn} ${page <= 1 ? styles.disabled : ''}`}
                                aria-disabled={page <= 1}
                            >
                                Previous
                            </Link>
                            <Link
                                href={`/admin/cases?page=${page + 1}&search=${search}&status=${status}&assignedTo=${assignedTo}`}
                                className={`${styles.pageBtn} ${page >= totalPages ? styles.disabled : ''}`}
                                aria-disabled={page >= totalPages}
                            >
                                Next
                            </Link>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

