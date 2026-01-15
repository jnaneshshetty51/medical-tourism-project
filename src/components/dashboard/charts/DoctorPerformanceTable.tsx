'use client';

// Removed import from @/components/ui/table as it does not exist

interface DoctorPerformance {
    name: string;
    hospital: string;
    cases: number;
    avgResponseTime: number;
}

interface DoctorPerformanceTableProps {
    data: DoctorPerformance[];
}

export default function DoctorPerformanceTable({ data }: DoctorPerformanceTableProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
                No doctor performance data available.
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                    <tr>
                        <th className="px-6 py-3">Doctor Name</th>
                        <th className="px-6 py-3">Hospital</th>
                        <th className="px-6 py-3 text-right">Cases Assigned</th>
                        <th className="px-6 py-3 text-right">Avg Response (hrs)</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((doctor, index) => (
                        <tr key={index} className="bg-white border-b hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                                {doctor.name}
                            </td>
                            <td className="px-6 py-4 text-slate-600">
                                {doctor.hospital}
                            </td>
                            <td className="px-6 py-4 text-right font-semibold text-slate-700">
                                {doctor.cases}
                            </td>
                            <td className="px-6 py-4 text-right">
                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${doctor.avgResponseTime <= 4 ? 'bg-green-100 text-green-700' :
                                        doctor.avgResponseTime <= 12 ? 'bg-amber-100 text-amber-700' :
                                            'bg-red-100 text-red-700'
                                    }`}>
                                    {doctor.avgResponseTime}h
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
