'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderOpen,
  Users,
  Building2,
  UserCog,
  Briefcase,
  DollarSign,
  FileText,
  Shield,
  Settings,
  BarChart3,
  AlertTriangle,
  MessageSquare,
  Globe,
  ClipboardList,
} from 'lucide-react';
import { clsx } from 'clsx';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Cases', href: '/cases', icon: FolderOpen },
  { name: 'Patients', href: '/patients', icon: Users },
  { name: 'Hospitals', href: '/hospitals', icon: Building2 },
  { name: 'Doctors', href: '/doctors', icon: UserCog },
  { name: 'Partners', href: '/partners', icon: Briefcase },
  { name: 'Finance', href: '/finance', icon: DollarSign },
  { name: 'Reports', href: '/reports', icon: BarChart3 },
  { name: 'Compliance', href: '/compliance', icon: Shield },
  { name: 'Content', href: '/content', icon: FileText },
  { name: 'Communication', href: '/communication', icon: MessageSquare },
  { name: 'Audit Logs', href: '/audit-logs', icon: ClipboardList },
  { name: 'System Controls', href: '/system-controls', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-64 flex-col bg-white border-r border-gray-200">
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-gray-200 px-6">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-white font-bold text-sm">AV</span>
          </div>
          <div>
            <h1 className="text-sm font-bold text-gray-900">AstraVeda Global Care</h1>
            <p className="text-xs text-gray-500">Super Admin</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
          return (
            <Link
              key={item.name}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-white'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
            <span className="text-white font-semibold text-sm">SA</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">Super Admin</p>
            <p className="text-xs text-gray-500 truncate">admin@astravela.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}
