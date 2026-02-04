import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import StickySidebar from "@/components/doctor/StickySidebar";
import styles from "./doctor.module.css";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Doctor Dashboard | AstraVeda Global Care",
    description: "Manage your patient cases, opinions, and appointments.",
};

export default async function DoctorLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    // Allow SUPER_ADMIN to view as well, or strictly restrict to DOCTOR? 
    // Usually admins might want to see, but requirement says "Doctor Dashboard".
    // Let's allow DOCTOR role.
    if (session.user.role !== "DOCTOR" && session.user.role !== "SUPER_ADMIN") {
        redirect("/");
    }

    return (
        <div className={styles.container}>
            <StickySidebar />
            <main className={styles.main}>
                {children}
            </main>
        </div>
    );
}
