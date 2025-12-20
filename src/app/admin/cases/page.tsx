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

    // Calculate stats
    const stats = {
        total: totalCases,
        pendingReview: cases.filter(c => c.status === 'PENDING_REVIEW').length,
        new: cases.filter(c => c.status === 'NEW').length,
        inProgress: cases.filter(c => c.status === 'IN_PROGRESS').length,
        closed: cases.filter(c => c.status === 'CLOSED').length,
    };

    // Build export URL
    const exportUrl = `/api/admin/cases/export?search=${search}&status=${status}&assignedTo=${assignedTo}`;

    // Add duplicate filter to where clause if needed
    const showDuplicates = typeof params.duplicates === "string" && params.duplicates === "true";
    if (showDuplicates) {
        where.isDuplicate = true;
    }

    const statusFilters = [
        { value: "all", label: "All", tone: styles.toneNeutral },
        { value: "PENDING_REVIEW", label: "Pending Review", tone: styles.toneWarning },
        { value: "NEW", label: "New", tone: styles.toneNew },
        { value: "QUOTE_SHARED", label: "Quote Shared", tone: styles.toneQuote },
        { value: "IN_PROGRESS", label: "In Progress", tone: styles.toneProgress },
        { value: "CLOSED", label: "Closed", tone: styles.toneClosed },
    ];

    const formatStatus = (value: string) => {
        switch (value) {
            case "PENDING_REVIEW":
                return "Pending Review";
            case "NEW":
                return "New";
            case "QUOTE_SHARED":
                return "Quote Shared";
            case "IN_PROGRESS":
                return "In Progress";
            case "CLOSED":
                return "Closed";
            default:
                return value.replace(/_/g, " ");
        }
    };

    return (
        <div className={styles.container}>
            {/* Header Section */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <span className={styles.headerIcon}>📋</span>
                        </div>
                        <div>
                            <h1>Case Management</h1>
                            <p className={styles.headerSubtitle}>Manage and track all patient cases</p>
                        </div>
                    </div>
                    <div className={styles.headerActions}>
                        <a href={exportUrl} className={styles.exportBtn} target="_blank" rel="noopener noreferrer">
                            <span className={styles.btnIcon}>⬇</span>
                            Export CSV
                        </a>
                        <Link href="/admin/cases/new" className={styles.createBtn}>
                            <span className={styles.btnIcon}>+</span>
                            New Case
                        </Link>
                    </div>
                </div>
                <div className={styles.headerMeta}>
                    <div className={styles.metaPill}>
                        <span className={styles.metaDot} />
                        Live overview of all active cases
                    </div>
                    <div className={styles.metaPillSecondary}>
                        Filters persist across refresh for quick follow-up
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#dbeafe' }}>
                        <span style={{ color: '#2563eb', fontSize: '1.5rem' }}>📋</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Cases</p>
                        <p className={styles.statValue}>{stats.total}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#ffedd5' }}>
                        <span style={{ color: '#ea580c', fontSize: '1.5rem' }}>⏳</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Pending Review</p>
                        <p className={styles.statValue}>{stats.pendingReview}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#fef3c7' }}>
                        <span style={{ color: '#d97706', fontSize: '1.5rem' }}>🆕</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>New Cases</p>
                        <p className={styles.statValue}>{stats.new}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#d1fae5' }}>
                        <span style={{ color: '#059669', fontSize: '1.5rem' }}>⚡</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>In Progress</p>
                        <p className={styles.statValue}>{stats.inProgress}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#f3f4f6' }}>
                        <span style={{ color: '#6b7280', fontSize: '1.5rem' }}>✅</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Closed</p>
                        <p className={styles.statValue}>{stats.closed}</p>
                    </div>
                </div>
            </div>

            {/* Filters Section */}
            <div className={styles.filtersCard}>
                <form className={styles.searchForm}>
                    <div className={styles.searchWrapper}>
                        <span className={styles.searchIcon}>🔍</span>
                        <input
                            type="text"
                            name="search"
                            placeholder="Search by ID, treatment, patient, or city..."
                            defaultValue={search}
                            className={styles.searchInput}
                        />
                    </div>
                    <div className={styles.filterWrapper}>
                        <span className={styles.filterIcon}>📊</span>
                        <select
                            name="status"
                            defaultValue={status}
                            className={styles.filterSelect}
                        >
                            <option value="all">All Statuses</option>
                            <option value="PENDING_REVIEW">Pending Review</option>
                            <option value="NEW">New</option>
                            <option value="QUOTE_SHARED">Quote Shared</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="CLOSED">Closed</option>
                        </select>
                    </div>
                    <div className={styles.filterWrapper}>
                        <span className={styles.filterIcon}>👥</span>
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
                    </div>
                    <button type="submit" className={styles.filterBtn}>
                        <span className={styles.btnIcon}>🔽</span>
                        Apply Filters
                    </button>
                </form>

                <div className={styles.quickFilters}>
                    {statusFilters.map((s) => {
                        const isActive = status === s.value;
                        return (
                            <Link
                                key={s.value}
                                href={`/admin/cases?status=${s.value}&search=${search}&assignedTo=${assignedTo}&duplicates=${showDuplicates}`}
                                className={`${styles.quickFilter} ${isActive ? styles.activeQuickFilter : ''} ${s.tone}`}
                            >
                                {s.label}
                            </Link>
                        );
                    })}
                    <Link
                        href={`/admin/cases?status=${status}&search=${search}&assignedTo=${assignedTo}&duplicates=${!showDuplicates}`}
                        className={`${styles.quickFilter} ${showDuplicates ? styles.activeQuickFilter : ''}`}
                        style={{ backgroundColor: showDuplicates ? '#fef3c7' : 'transparent', color: showDuplicates ? '#92400e' : '#6b7280' }}
                    >
                        🔄 {showDuplicates ? 'Hide' : 'Show'} Duplicates
                    </Link>
                </div>
            </div>

            {cases.length === 0 ? (
                <div className={styles.empty}>
                    <div className={styles.emptyIcon}>
                        <span style={{ fontSize: '3rem' }}>📋</span>
                    </div>
                    <h3 className={styles.emptyTitle}>No cases found</h3>
                    <p className={styles.emptyText}>
                        {search || status !== "all" || assignedTo !== "all"
                            ? "Try adjusting your filters to find cases."
                            : "Get started by creating a new case."}
                    </p>
                    {(!search && status === "all" && assignedTo === "all") && (
                        <Link href="/admin/cases/new" className={styles.emptyAction}>
                            <span className={styles.btnIcon}>+</span>
                            Create First Case
                        </Link>
                    )}
                </div>
            ) : (
                <>
                    <div className={styles.tableContainer}>
                        <div className={styles.tableHeader}>
                            <p className={styles.tableInfo}>
                                Showing <strong>{skip + 1}</strong> to <strong>{Math.min(skip + limit, totalCases)}</strong> of <strong>{totalCases}</strong> cases
                            </p>
                        </div>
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
                                        <td>
                                            <div className={styles.caseId}>
                                                <span className={styles.caseIdIcon}>📄</span>
                                                #{c.id.slice(0, 8)}
                                                {c.isDuplicate && (
                                                    <span className={styles.duplicateBadge} title={`Duplicate of case ${c.originalCaseId?.slice(0, 8)}`}>
                                                        🔄 Duplicate
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <div className={styles.patientInfo}>
                                                <div className={styles.patientName}>{c.patient?.name || "Unknown"}</div>
                                                <div className={styles.patientEmail}>{c.patient?.email}</div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className={styles.treatmentInfo}>
                                                {c.treatmentType || "-"}
                                            </div>
                                        </td>
                                        <td>
                                            <div className={styles.destinationInfo}>
                                                <span className={styles.destinationIcon}>📍</span>
                                                {c.destinationCity || "-"}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`${styles.statusBadge} ${styles[`status_${c.status}`]}`}>
                                                {formatStatus(c.status)}
                                            </span>
                                        </td>
                                        <td>
                                            <div className={styles.assignedInfo}>
                                                {c.assignedTo?.name || (
                                                    <span className={styles.unassigned}>Unassigned</span>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <div className={styles.dateInfo}>
                                                <span className={styles.dateIcon}>📅</span>
                                                {new Date(c.createdAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </div>
                                        </td>
                                        <td>
                                            <Link href={`/admin/cases/${c.id}`} className={styles.actionBtn}>
                                                View
                                                <span className={styles.actionIcon}>→</span>
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className={styles.pagination}>
                        <div className={styles.pageInfo}>
                            Page <strong>{page}</strong> of <strong>{totalPages}</strong>
                        </div>
                        <div className={styles.pageControls}>
                            <Link
                                href={`/admin/cases?page=${page - 1}&search=${search}&status=${status}&assignedTo=${assignedTo}`}
                                className={`${styles.pageBtn} ${page <= 1 ? styles.disabled : ''}`}
                                aria-disabled={page <= 1}
                            >
                                <span className={styles.pageIcon}>←</span>
                                Previous
                            </Link>
                            <span className={styles.pageNumbers}>
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let pageNum;
                                    if (totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (page <= 3) {
                                        pageNum = i + 1;
                                    } else if (page >= totalPages - 2) {
                                        pageNum = totalPages - 4 + i;
                                    } else {
                                        pageNum = page - 2 + i;
                                    }
                                    return (
                                        <Link
                                            key={pageNum}
                                            href={`/admin/cases?page=${pageNum}&search=${search}&status=${status}&assignedTo=${assignedTo}`}
                                            className={`${styles.pageNumber} ${page === pageNum ? styles.active : ''}`}
                                        >
                                            {pageNum}
                                        </Link>
                                    );
                                })}
                            </span>
                            <Link
                                href={`/admin/cases?page=${page + 1}&search=${search}&status=${status}&assignedTo=${assignedTo}`}
                                className={`${styles.pageBtn} ${page >= totalPages ? styles.disabled : ''}`}
                                aria-disabled={page >= totalPages}
                            >
                                Next
                                <span className={styles.pageIcon}>→</span>
                            </Link>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

