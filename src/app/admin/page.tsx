import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default async function AdminDashboard() {
    redirect("/admin/dashboard");

    const session = await getServerSession(authOptions);

    // Calculate date 7 days ago
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Fetch stats in parallel
    const [
        newCasesCount,
        activeCasesCount,
        revenueResult,
        recentCases
    ] = await Promise.all([
        prisma.case.count({
            where: {
                createdAt: {
                    gte: sevenDaysAgo,
                },
            },
        }),
        prisma.case.count({
            where: {
                status: {
                    not: "CLOSED",
                },
            },
        }),
        prisma.payment.aggregate({
            _sum: {
                amount: true,
            },
            where: {
                status: "SUCCESS",
                createdAt: {
                    gte: sevenDaysAgo,
                },
            },
        }),
        prisma.case.findMany({
            take: 5,
            orderBy: {
                createdAt: "desc",
            },
            include: {
                patient: {
                    select: {
                        name: true,
                        email: true,
                    }
                }
            }
        })
    ]);

    const revenue = revenueResult._sum.amount || 0;

    return (
        <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: "bold", marginBottom: "1.5rem" }}>
                Welcome back, {session?.user?.name}
            </h1>

            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "1.5rem",
                marginBottom: "2rem"
            }}>
                {/* KPI Cards */}
                <div style={{ padding: "1.5rem", background: "white", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                    <h3 style={{ color: "var(--color-gray-500)", fontSize: "0.875rem", marginBottom: "0.5rem" }}>New Cases (7d)</h3>
                    <p style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--color-primary)" }}>{newCasesCount}</p>
                </div>

                <div style={{ padding: "1.5rem", background: "white", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                    <h3 style={{ color: "var(--color-gray-500)", fontSize: "0.875rem", marginBottom: "0.5rem" }}>Active Cases</h3>
                    <p style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--color-secondary)" }}>{activeCasesCount}</p>
                </div>

                <div style={{ padding: "1.5rem", background: "white", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                    <h3 style={{ color: "var(--color-gray-500)", fontSize: "0.875rem", marginBottom: "0.5rem" }}>Revenue (7d)</h3>
                    <p style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--color-primary)" }}>
                        ${revenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                    </p>
                </div>
            </div>

            {/* Recent Activity Section */}
            <div style={{ background: "white", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", padding: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                    <h2 style={{ fontSize: "1.125rem", fontWeight: "600" }}>Recent Cases</h2>
                    <Link href="/admin/cases" style={{ color: "var(--color-primary)", fontSize: "0.875rem", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        View All <ArrowRight size={16} />
                    </Link>
                </div>

                <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
                        <thead>
                            <tr style={{ borderBottom: "1px solid var(--color-gray-200)", textAlign: "left" }}>
                                <th style={{ padding: "0.75rem 0", color: "var(--color-gray-500)", fontWeight: "500" }}>Patient</th>
                                <th style={{ padding: "0.75rem 0", color: "var(--color-gray-500)", fontWeight: "500" }}>Treatment</th>
                                <th style={{ padding: "0.75rem 0", color: "var(--color-gray-500)", fontWeight: "500" }}>Status</th>
                                <th style={{ padding: "0.75rem 0", color: "var(--color-gray-500)", fontWeight: "500" }}>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentCases.length === 0 ? (
                                <tr>
                                    <td colSpan={4} style={{ padding: "1rem 0", textAlign: "center", color: "var(--color-gray-500)" }}>
                                        No cases found.
                                    </td>
                                </tr>
                            ) : (
                                recentCases.map((c: any) => (
                                    <tr key={c.id} style={{ borderBottom: "1px solid var(--color-gray-100)" }}>
                                        <td style={{ padding: "0.75rem 0" }}>
                                            <div style={{ fontWeight: "500" }}>{c.patient.name || "Unknown"}</div>
                                            <div style={{ fontSize: "0.75rem", color: "var(--color-gray-500)" }}>{c.patient.email}</div>
                                        </td>
                                        <td style={{ padding: "0.75rem 0" }}>{c.treatmentType || "N/A"}</td>
                                        <td style={{ padding: "0.75rem 0" }}>
                                            <span style={{
                                                padding: "0.25rem 0.5rem",
                                                borderRadius: "9999px",
                                                fontSize: "0.75rem",
                                                fontWeight: "500",
                                                backgroundColor: c.status === "NEW" ? "#dbeafe" : "#f3f4f6",
                                                color: c.status === "NEW" ? "#1e40af" : "#374151"
                                            }}>
                                                {c.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: "0.75rem 0", color: "var(--color-gray-500)" }}>
                                            {new Date(c.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

}
