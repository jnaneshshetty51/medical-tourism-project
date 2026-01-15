"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Calendar,
    Users,
    FileText,
    Settings,
    LogOut,
    Clock,
    ClipboardList,
    MessageSquare
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import styles from "../admin/Sidebar.module.css"; // Reuse admin sidebar styles for consistency

const DoctorSidebar = () => {
    const pathname = usePathname();
    const { data: session } = useSession();
    const userRole = session?.user?.role;

    const menuItems = [
        {
            title: "Overview",
            href: "/doctor",
            icon: LayoutDashboard,
        },
        {
            title: "Appointments",
            href: "/doctor/appointments",
            icon: Calendar,
        },
        {
            title: "My Patients",
            href: "/doctor/patients",
            icon: Users,
        },
        {
            title: "Cases",
            href: "/doctor/cases",
            icon: ClipboardList,
        },
        {
            title: "Schedule",
            href: "/doctor/schedule",
            icon: Clock,
        },
        {
            title: "Messages",
            href: "/doctor/messages",
            icon: MessageSquare,
        },
        {
            title: "Settings",
            href: "/doctor/settings",
            icon: Settings,
        },
    ];

    return (
        <aside className={styles.sidebar}>
            <nav className={styles.nav}>
                {menuItems.map((item) => {
                    const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`${styles.link} ${isActive ? styles.active : ""}`}
                        >
                            <item.icon size={20} />
                            <span>{item.title}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className={styles.footer}>
                <div className={styles.user}>
                    <div className={styles.avatar}>
                        {session?.user?.name?.[0] || "D"}
                    </div>
                    <div className={styles.userInfo}>
                        <p className={styles.userName}>{session?.user?.name}</p>
                        <p className={styles.userRole}>Doctor</p>
                    </div>
                </div>
                <button onClick={() => signOut()} className={styles.logoutBtn}>
                    <LogOut size={18} />
                </button>
            </div>
        </aside>
    );
};

export default DoctorSidebar;
