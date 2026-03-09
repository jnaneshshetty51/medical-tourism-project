import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { ROLES } from "@medical-tourism-project/shared-constants";

export default async function DashboardPage() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    const role = session.user.role;

    switch (role) {
        case ROLES.SUPER_ADMIN:
        case ROLES.STAFF:
            redirect("/admin/dashboard");
        case ROLES.HOSPITAL:
            redirect("/hospital/dashboard");
        case ROLES.DOCTOR:
            redirect("/doctor");
        case ROLES.PATIENT:
        default:
            redirect("/patient/dashboard");
    }
}
