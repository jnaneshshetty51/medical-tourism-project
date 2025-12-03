import prisma from "@/lib/prisma";
import Link from "next/link";
import styles from "./patients.module.css";

export default async function PatientsPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const params = await searchParams;
    const search = typeof params.search === "string" ? params.search : "";
    const page = typeof params.page === "string" ? parseInt(params.page) : 1;
    const limit = 20;
    const skip = (page - 1) * limit;

    const where = search
        ? {
            OR: [
                { name: { contains: search, mode: "insensitive" as const } },
                { email: { contains: search, mode: "insensitive" as const } },
                { phone: { contains: search, mode: "insensitive" as const } },
            ],
        }
        : {};

    const [patients, totalPatients] = await Promise.all([
        prisma.user.findMany({
            where: {
                ...where,
                role: "PATIENT",
            },
            include: {
                createdCases: {
                    select: {
                        id: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
            skip,
            take: limit,
        }),
        prisma.user.count({
            where: {
                ...where,
                role: "PATIENT",
            },
        }),
    ]);

    const totalPages = Math.ceil(totalPatients / limit);

    // Calculate stats
    const stats = {
        total: totalPatients,
        newThisMonth: patients.filter(p => {
            const createdAt = new Date(p.createdAt);
            const now = new Date();
            return createdAt.getMonth() === now.getMonth() && createdAt.getFullYear() === now.getFullYear();
        }).length,
        withCases: patients.filter(p => p.createdCases.length > 0).length,
        withoutCases: patients.filter(p => p.createdCases.length === 0).length,
    };

    return (
        <div className={styles.container}>
            {/* Header Section */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <span className={styles.headerIcon}>👥</span>
                        </div>
                        <div>
                            <h1>Patient Management</h1>
                            <p className={styles.headerSubtitle}>Manage and track all patient records</p>
                        </div>
                    </div>
                    <div className={styles.headerActions}>
                        <Link href="/admin/patients/analytics" className={styles.analyticsBtn}>
                            <span className={styles.btnIcon}>📊</span>
                            Analytics
                        </Link>
                        <Link href="/admin/patients/new" className={styles.createBtn}>
                            <span className={styles.btnIcon}>+</span>
                            New Patient
                        </Link>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#dbeafe' }}>
                        <span style={{ color: '#2563eb', fontSize: '1.5rem' }}>👥</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Patients</p>
                        <p className={styles.statValue}>{stats.total}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#fef3c7' }}>
                        <span style={{ color: '#d97706', fontSize: '1.5rem' }}>🆕</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>New This Month</p>
                        <p className={styles.statValue}>{stats.newThisMonth}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#d1fae5' }}>
                        <span style={{ color: '#059669', fontSize: '1.5rem' }}>📋</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>With Cases</p>
                        <p className={styles.statValue}>{stats.withCases}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#f3f4f6' }}>
                        <span style={{ color: '#6b7280', fontSize: '1.5rem' }}>📝</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Without Cases</p>
                        <p className={styles.statValue}>{stats.withoutCases}</p>
                    </div>
                </div>
            </div>

            {/* Filters Section */}
            <div className={styles.filters}>
                <form method="get" className={styles.searchForm}>
                    <div className={styles.searchWrapper}>
                        <span className={styles.searchIcon}>🔍</span>
                        <input
                            type="text"
                            name="search"
                            placeholder="Search by name, email, or phone..."
                            defaultValue={search}
                            className={styles.searchInput}
                        />
                    </div>
                    <button type="submit" className={styles.searchBtn}>
                        <span className={styles.btnIcon}>🔍</span>
                        Search
                    </button>
                    {search && (
                        <Link href="/admin/patients" className={styles.clearBtn}>
                            <span className={styles.btnIcon}>✕</span>
                            Clear
                        </Link>
                    )}
                </form>
            </div>

            {patients.length === 0 ? (
                <div className={styles.empty}>
                    <div className={styles.emptyIcon}>
                        <span style={{ fontSize: '3rem' }}>👥</span>
                    </div>
                    <h3 className={styles.emptyTitle}>No patients found</h3>
                    <p className={styles.emptyText}>
                        {search
                            ? "Try adjusting your search to find patients."
                            : "Get started by creating a new patient."}
                    </p>
                    {!search && (
                        <Link href="/admin/patients/new" className={styles.emptyAction}>
                            <span className={styles.btnIcon}>+</span>
                            Create First Patient
                        </Link>
                    )}
                </div>
            ) : (
                <div className={styles.tableContainer}>
                    <div className={styles.tableHeader}>
                        <p className={styles.tableInfo}>
                            Showing <strong>{skip + 1}</strong> to <strong>{Math.min(skip + limit, totalPatients)}</strong> of <strong>{totalPatients}</strong> patients
                        </p>
                    </div>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Country</th>
                                <th>Cases</th>
                                <th>Joined</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {patients.map((patient) => (
                                <tr key={patient.id}>
                                    <td>
                                        <div className={styles.patientInfo}>
                                            <div className={styles.patientName}>
                                                {patient.name || "Unnamed"}
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.emailInfo}>
                                            <span className={styles.emailIcon}>✉</span>
                                            {patient.email}
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.phoneInfo}>
                                            <span className={styles.phoneIcon}>📞</span>
                                            {patient.phone || "—"}
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.countryInfo}>
                                            <span className={styles.countryIcon}>🌍</span>
                                            {patient.country || "—"}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={styles.badge}>
                                            {patient.createdCases.length}
                                        </span>
                                    </td>
                                    <td>
                                        <div className={styles.dateInfo}>
                                            <span className={styles.dateIcon}>📅</span>
                                            {new Date(patient.createdAt).toLocaleDateString('en-US', { 
                                                year: 'numeric', 
                                                month: 'short', 
                                                day: 'numeric' 
                                            })}
                                        </div>
                                    </td>
                                    <td>
                                        <Link
                                            href={`/admin/patients/${patient.id}`}
                                            className={styles.actionBtn}
                                        >
                                            View
                                            <span className={styles.actionIcon}>→</span>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {totalPages > 1 && (
                <div className={styles.pagination}>
                    <div className={styles.pageInfo}>
                        Page <strong>{page}</strong> of <strong>{totalPages}</strong>
                    </div>
                    <div className={styles.pageControls}>
                        {page > 1 && (
                            <Link
                                href={`/admin/patients?page=${page - 1}${search ? `&search=${search}` : ""}`}
                                className={styles.pageBtn}
                            >
                                <span className={styles.pageIcon}>←</span>
                                Previous
                            </Link>
                        )}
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
                                        href={`/admin/patients?page=${pageNum}${search ? `&search=${search}` : ""}`}
                                        className={`${styles.pageNumber} ${page === pageNum ? styles.active : ''}`}
                                    >
                                        {pageNum}
                                    </Link>
                                );
                            })}
                        </span>
                        {page < totalPages && (
                            <Link
                                href={`/admin/patients?page=${page + 1}${search ? `&search=${search}` : ""}`}
                                className={styles.pageBtn}
                            >
                                Next
                                <span className={styles.pageIcon}>→</span>
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
