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

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Patients</h1>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Link href="/admin/patients/analytics" className="btn btn-outline">
                        Analytics
                    </Link>
                    <Link href="/admin/patients/new" className="btn btn-primary">
                        + New Patient
                    </Link>
                </div>
            </div>

            <div className={styles.filters}>
                <form method="get" className={styles.searchForm}>
                    <input
                        type="text"
                        name="search"
                        placeholder="Search by name, email, or phone..."
                        defaultValue={search}
                        className={styles.searchInput}
                    />
                    <button type="submit" className="btn">
                        Search
                    </button>
                    {search && (
                        <Link href="/admin/patients" className="btn btn-outline">
                            Clear
                        </Link>
                    )}
                </form>
            </div>

            <div className={styles.tableContainer}>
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
                        {patients.length === 0 ? (
                            <tr>
                                <td colSpan={7} className={styles.emptyState}>
                                    {search
                                        ? "No patients found matching your search."
                                        : "No patients yet. Create your first patient to get started."}
                                </td>
                            </tr>
                        ) : (
                            patients.map((patient) => (
                                <tr key={patient.id}>
                                    <td>
                                        <div className={styles.patientName}>
                                            {patient.name || "Unnamed"}
                                        </div>
                                    </td>
                                    <td>{patient.email}</td>
                                    <td>{patient.phone || "—"}</td>
                                    <td>{patient.country || "—"}</td>
                                    <td>
                                        <span className={styles.badge}>0</span>
                                    </td>
                                    <td className={styles.date}>
                                        {new Date(patient.createdAt).toLocaleDateString()}
                                    </td>
                                    <td>
                                        <Link
                                            href={`/admin/patients/${patient.id}`}
                                            className={styles.actionLink}
                                        >
                                            View
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {totalPages > 1 && (
                <div className={styles.pagination}>
                    {page > 1 && (
                        <Link
                            href={`/admin/patients?page=${page - 1}${search ? `&search=${search}` : ""}`}
                            className="btn btn-outline"
                        >
                            Previous
                        </Link>
                    )}
                    <span className={styles.pageInfo}>
                        Page {page} of {totalPages}
                    </span>
                    {page < totalPages && (
                        <Link
                            href={`/admin/patients?page=${page + 1}${search ? `&search=${search}` : ""}`}
                            className="btn btn-outline"
                        >
                            Next
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
}
