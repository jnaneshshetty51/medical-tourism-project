import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function PatientDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    const patient = await prisma.user.findUnique({
        where: { id },
        include: {
            patientProfile: true,
            createdCases: {
                orderBy: { createdAt: "desc" },
            },
        },
    });

    if (!patient) {
        notFound();
    }

    return (
        <div style={{ padding: "2rem" }}>
            <div style={{ marginBottom: "2rem" }}>
                <Link
                    href="/admin/patients"
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        color: "#6b7280",
                        marginBottom: "1rem",
                    }}
                >
                    <ArrowLeft size={16} /> Back to Patients
                </Link>
                <h1 style={{ fontSize: "1.875rem", fontWeight: "bold" }}>{patient.name}</h1>
                <p style={{ color: "#6b7280" }}>{patient.email}</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "2rem" }}>
                {/* Patient Info */}
                <div style={{ background: "white", padding: "1.5rem", borderRadius: "0.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                    <h2 style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "1rem" }}>Personal Information</h2>
                    <div style={{ display: "grid", gap: "1rem" }}>
                        <div>
                            <label style={{ display: "block", fontSize: "0.875rem", color: "#6b7280" }}>Phone</label>
                            <div>{patient.phone || "—"}</div>
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "0.875rem", color: "#6b7280" }}>Location</label>
                            <div>{patient.city}, {patient.country}</div>
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "0.875rem", color: "#6b7280" }}>Joined</label>
                            <div>{new Date(patient.createdAt).toLocaleDateString()}</div>
                        </div>
                    </div>
                </div>

                {/* Cases */}
                <div style={{ background: "white", padding: "1.5rem", borderRadius: "0.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                        <h2 style={{ fontSize: "1.25rem", fontWeight: "600" }}>Cases</h2>
                        <Link href={`/admin/cases/new?patientId=${patient.id}`} style={{ color: "#2563eb", fontSize: "0.875rem" }}>
                            + New Case
                        </Link>
                    </div>

                    {patient.createdCases.length === 0 ? (
                        <p style={{ color: "#6b7280", textAlign: "center", padding: "2rem 0" }}>No cases found for this patient.</p>
                    ) : (
                        <div style={{ display: "grid", gap: "1rem" }}>
                            {patient.createdCases.map((c) => (
                                <div key={c.id} style={{ border: "1px solid #e5e7eb", padding: "1rem", borderRadius: "0.375rem" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                                        <span style={{ fontWeight: "500" }}>{c.treatmentType || "General Enquiry"}</span>
                                        <span style={{
                                            padding: "0.125rem 0.5rem",
                                            borderRadius: "9999px",
                                            fontSize: "0.75rem",
                                            backgroundColor: c.status === "NEW" ? "#dbeafe" : "#f3f4f6",
                                            color: c.status === "NEW" ? "#1e40af" : "#374151"
                                        }}>
                                            {c.status}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                                        Created on {new Date(c.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
