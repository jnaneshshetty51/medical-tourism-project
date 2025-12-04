"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BriefcaseMedical,
  Users,
  Building2,
  FileText,
  CreditCard,
  FileEdit,
  Shield,
  Settings,
  LogOut,
  Megaphone,
  MessageSquare,
  Plug,
  Calendar,
  Target,
  TrendingUp,
  FileCheck,
  CalendarCheck,
  DollarSign,
  ClipboardList,
  Award,
  UsersRound,
  FolderOpen,
  Route,
  Eye,
  Bell,
  Plane,
  Receipt
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import styles from "./Sidebar.module.css";

const Sidebar = () => {
  const pathname = usePathname();
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  const menuItems = [
    {
      title: "Overview",
      href: "/admin",
      icon: LayoutDashboard,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Cases",
      href: "/admin/cases",
      icon: BriefcaseMedical,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Patients",
      href: "/admin/patients",
      icon: Users,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Hospitals & Treatments",
      href: "/admin/hospitals",
      icon: Building2,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Hospital Registrations",
      href: "/admin/hospitals/registrations",
      icon: Building2,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Documents",
      href: "/admin/documents",
      icon: FileText,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Payments & Finance",
      href: "/admin/finance",
      icon: CreditCard,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Marketing",
      href: "/admin/marketing",
      icon: Megaphone,
      roles: ["SUPER_ADMIN"],
    },
    {
      title: "Communication",
      href: "/admin/communication",
      icon: MessageSquare,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Appointments",
      href: "/admin/appointments",
      icon: Calendar,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    // Phase 1 Features
    {
      title: "Leads",
      href: "/admin/leads",
      icon: Target,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Advanced Analytics",
      href: "/admin/analytics/advanced",
      icon: TrendingUp,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Quote Templates",
      href: "/admin/quotes/templates",
      icon: FileCheck,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Document Templates",
      href: "/admin/documents/templates",
      icon: FileText,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Capacity Planning",
      href: "/admin/capacity",
      icon: ClipboardList,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    // Phase 2 Features
    {
      title: "Comparative Quotes",
      href: "/admin/quotes/compare",
      icon: Receipt,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Calendar & Availability",
      href: "/admin/calendar",
      icon: CalendarCheck,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Pricing & Currency",
      href: "/admin/pricing",
      icon: DollarSign,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Surveys & NPS",
      href: "/admin/surveys",
      icon: ClipboardList,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Quality Metrics",
      href: "/admin/quality",
      icon: Award,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    // Phase 3 Features
    {
      title: "Team Collaboration",
      href: "/admin/team/collaboration",
      icon: UsersRound,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Medical Team",
      href: "/admin/team/doctors",
      icon: UsersRound,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Document Requests",
      href: "/admin/documents/requests",
      icon: FolderOpen,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Journey Timeline",
      href: "/admin/journey",
      icon: Route,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Competitor Intelligence",
      href: "/admin/intelligence",
      icon: Eye,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    // Phase 4 Features
    {
      title: "Notifications",
      href: "/admin/notifications",
      icon: Bell,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Travel Coordination",
      href: "/admin/travel",
      icon: Plane,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Quotes Dashboard",
      href: "/admin/quotes",
      icon: Receipt,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
    {
      title: "Integrations",
      href: "/admin/integrations",
      icon: Plug,
      roles: ["SUPER_ADMIN"],
    },
    {
      title: "Content / CMS",
      href: "/admin/cms",
      icon: FileEdit,
      roles: ["SUPER_ADMIN"],
    },
    {
      title: "Users & Roles",
      href: "/admin/users",
      icon: Shield,
      roles: ["SUPER_ADMIN"],
    },
    {
      title: "Settings",
      href: "/admin/settings",
      icon: Settings,
      roles: ["SUPER_ADMIN", "STAFF"],
    },
  ];

  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav}>
        {menuItems.map((item) => {
          if (!item.roles.includes(userRole || "")) return null;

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
            {session?.user?.name?.[0] || "U"}
          </div>
          <div className={styles.userInfo}>
            <p className={styles.userName}>{session?.user?.name}</p>
            <p className={styles.userRole}>{userRole?.replace("_", " ")}</p>
          </div>
        </div>
        <button onClick={() => signOut()} className={styles.logoutBtn}>
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
