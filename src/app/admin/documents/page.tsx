import prisma from "@/lib/prisma";
import Link from "next/link";
import styles from "./documents.module.css";

export default async function DocumentsPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const params = await searchParams;
    const search = typeof params.search === "string" ? params.search : "";
    const caseId = typeof params.caseId === "string" ? params.caseId : "";
    const page = typeof params.page === "string" ? parseInt(params.page) : 1;
    const limit = 20;
    const skip = (page - 1) * limit;

    // Fetch all cases to get their documents
    const cases = await prisma.case.findMany({
        where: caseId ? { id: caseId } : undefined,
        include: {
            patient: {
                select: {
                    name: true,
                    email: true,
                },
            },
        },
    });

    // Parse documents from all cases
    let allDocuments: Array<{
        id: string;
        name: string;
        url: string;
        type: string;
        caseId: string;
        caseNumber: string;
        patientName: string;
        uploadedBy?: string;
        visibleToPatient: boolean;
        uploadedAt: Date;
    }> = [];

    cases.forEach((c) => {
        if (c.documents) {
            try {
                const docs = JSON.parse(c.documents);
                if (Array.isArray(docs)) {
                    docs.forEach((doc: any) => {
                        allDocuments.push({
                            id: `${c.id}-${doc.name || Math.random()}`,
                            name: doc.name || "Untitled Document",
                            url: doc.url || "",
                            type: doc.type || "unknown",
                            caseId: c.id,
                            caseNumber: c.id.slice(0, 8),
                            patientName: c.patient?.name || "Unknown",
                            uploadedBy: doc.uploadedBy,
                            visibleToPatient: doc.visibleToPatient !== false,
                            uploadedAt: doc.uploadedAt ? new Date(doc.uploadedAt) : c.updatedAt,
                        });
                    });
                }
            } catch (e) {
                // Invalid JSON, skip
            }
        }
    });

    // Filter by search
    if (search) {
        allDocuments = allDocuments.filter(
            (doc) =>
                doc.name.toLowerCase().includes(search.toLowerCase()) ||
                doc.patientName.toLowerCase().includes(search.toLowerCase()) ||
                doc.caseNumber.toLowerCase().includes(search.toLowerCase())
        );
    }

    // Sort by upload date (newest first)
    allDocuments.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());

    const totalDocuments = allDocuments.length;
    const paginatedDocuments = allDocuments.slice(skip, skip + limit);
    const totalPages = Math.ceil(totalDocuments / limit);

    // Get all cases for filter dropdown
    const allCases = await prisma.case.findMany({
        take: 100,
        include: {
            patient: {
                select: {
                    name: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <span className={styles.headerIcon}>📄</span>
                        </div>
                        <div>
                            <h1 className={styles.title}>Documents</h1>
                            <p className={styles.headerSubtitle}>Manage and track all patient documents</p>
                        </div>
                    </div>
                    <div className={styles.headerActions}>
                        <span className={styles.count}>{totalDocuments} documents</span>
                    </div>
                </div>
            </div>

            <div className={styles.filters}>
                <form method="get" className={styles.searchForm}>
                    <input
                        type="text"
                        name="search"
                        placeholder="Search by document name, patient, or case ID..."
                        defaultValue={search}
                        className={styles.searchInput}
                    />
                    <select
                        name="caseId"
                        defaultValue={caseId}
                        className={styles.filterSelect}
                    >
                        <option value="">All Cases</option>
                        {allCases.map((c) => (
                            <option key={c.id} value={c.id}>
                                #{c.id.slice(0, 8)} - {c.patient?.name || "Unknown"}
                            </option>
                        ))}
                    </select>
                    <button type="submit" className={styles.filterBtn}>
                        Filter
                    </button>
                    {(search || caseId) && (
                        <Link href="/admin/documents" className={styles.clearBtn}>
                            Clear
                        </Link>
                    )}
                </form>
            </div>

            {paginatedDocuments.length === 0 ? (
                <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>📄</div>
                    <h3>No documents found</h3>
                    <p>
                        {search || caseId
                            ? "No documents match your search criteria."
                            : "Documents uploaded to cases will appear here."}
                    </p>
                </div>
            ) : (
                <>
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Document Name</th>
                                    <th>Type</th>
                                    <th>Case</th>
                                    <th>Patient</th>
                                    <th>Visibility</th>
                                    <th>Uploaded</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedDocuments.map((doc) => (
                                    <tr key={doc.id}>
                                        <td>
                                            <div className={styles.documentName}>
                                                {doc.name}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={styles.typeBadge}>
                                                {doc.type}
                                            </span>
                                        </td>
                                        <td>
                                            <Link
                                                href={`/admin/cases/${doc.caseId}`}
                                                className={styles.caseLink}
                                            >
                                                #{doc.caseNumber}
                                            </Link>
                                        </td>
                                        <td>{doc.patientName}</td>
                                        <td>
                                            <span
                                                className={`${styles.visibilityBadge} ${doc.visibleToPatient
                                                    ? styles.visible
                                                    : styles.hidden
                                                    }`}
                                            >
                                                {doc.visibleToPatient
                                                    ? "Visible"
                                                    : "Hidden"}
                                            </span>
                                        </td>
                                        <td className={styles.date}>
                                            {doc.uploadedAt.toLocaleDateString()}
                                        </td>
                                        <td>
                                            <div className={styles.actions}>
                                                {doc.url && (
                                                    <a
                                                        href={doc.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className={styles.actionLink}
                                                    >
                                                        View
                                                    </a>
                                                )}
                                                <form
                                                    action={`/api/admin/cases/${doc.caseId}/documents?documentId=${doc.id}`}
                                                    method="DELETE"
                                                    style={{ display: 'inline' }}
                                                    onSubmit={(e) => {
                                                        e.preventDefault();
                                                        if (confirm('Are you sure you want to delete this document?')) {
                                                            fetch(`/api/admin/cases/${doc.caseId}/documents?documentId=${doc.id}`, {
                                                                method: 'DELETE',
                                                            }).then(() => {
                                                                window.location.reload();
                                                            });
                                                        }
                                                    }}
                                                >
                                                    <button
                                                        type="submit"
                                                        className={styles.deleteBtn}
                                                    >
                                                        Delete
                                                    </button>
                                                </form>
                                            </div>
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
                                    href={`/admin/documents?page=${page - 1}${search ? `&search=${search}` : ""
                                        }${caseId ? `&caseId=${caseId}` : ""}`}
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
                                    href={`/admin/documents?page=${page + 1}${search ? `&search=${search}` : ""
                                        }${caseId ? `&caseId=${caseId}` : ""}`}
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
