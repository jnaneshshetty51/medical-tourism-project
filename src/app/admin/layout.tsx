import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import StickySidebar from "@/components/admin/StickySidebar";
import styles from "./admin.module.css";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    if (session.user.role !== "SUPER_ADMIN" && session.user.role !== "STAFF") {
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
