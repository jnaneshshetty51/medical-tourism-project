import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import StickySidebar from "@/components/doctor/StickySidebar";
import styles from "../admin/admin.module.css"; // Reuse admin layout styles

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
