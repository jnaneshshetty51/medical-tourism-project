'use client';

import { ReactNode } from 'react';
import { LucideIcon, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { clsx } from 'clsx';

interface DashboardWidgetProps {
  title: string;
  icon: LucideIcon;
  iconColor?: string;
  badge?: number | string;
  onClick?: () => void;
  href?: string;
  children?: ReactNode;
  className?: string;
}

export function DashboardWidget({
  title,
  icon: Icon,
  iconColor = 'text-primary',
  badge,
  onClick,
  href,
  children,
  className,
}: DashboardWidgetProps) {
  const router = useRouter();

  const handleClick = () => {
    if (href) {
      router.push(href);
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <div
      onClick={handleClick}
      className={clsx(
        'rounded-lg border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-all cursor-pointer group',
        className
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={clsx('rounded-lg p-3 bg-opacity-10', iconColor.replace('text-', 'bg-'))}>
            <Icon className={clsx('h-6 w-6', iconColor)} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            {badge !== undefined && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary text-white mt-1">
                {badge}
              </span>
            )}
          </div>
        </div>
        <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-primary transition-colors" />
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
