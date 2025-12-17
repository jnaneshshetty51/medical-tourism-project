import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Calendar, Users, Clock, ClipboardList } from "lucide-react";

export default async function DoctorDashboard() {
    const session = await getServerSession(authOptions);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Doctor Dashboard</h1>
                    <p className="text-slate-500">Welcome back, Dr. {session?.user?.name}</p>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                    title="Appointments Today"
                    value="4"
                    icon={<Calendar className="text-blue-600" size={24} />}
                    bg="bg-blue-50"
                />
                <StatsCard
                    title="Active Patients"
                    value="12"
                    icon={<Users className="text-green-600" size={24} />}
                    bg="bg-green-50"
                />
                <StatsCard
                    title="Pending Cases"
                    value="3"
                    icon={<ClipboardList className="text-purple-600" size={24} />}
                    bg="bg-purple-50"
                />
                <StatsCard
                    title="Next Available"
                    value="2:30 PM"
                    icon={<Clock className="text-orange-600" size={24} />}
                    bg="bg-orange-50"
                />
            </div>

            {/* Pending Implementation Placeholder */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 min-h-[400px] flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                    <ClipboardList className="text-slate-400" size={32} />
                </div>
                <h3 className="text-lg font-semibold text-slate-800">Your Dashboard is Ready</h3>
                <p className="text-slate-500 max-w-md mt-2">
                    You can now navigate through the sidebar to manage your appointments, patients, and cases.
                    The detailed views for each section will be implemented next.
                </p>
            </div>

        </div>
    );
}

function StatsCard({ title, value, icon, bg }: { title: string; value: string; icon: React.ReactNode; bg: string }) {
    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${bg}`}>
                {icon}
            </div>
            <div>
                <p className="text-sm text-slate-500 font-medium">{title}</p>
                <p className="text-2xl font-bold text-slate-800">{value}</p>
            </div>
        </div>
    );
}
