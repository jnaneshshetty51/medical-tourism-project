'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';
import { Fragment } from 'react';

export default function Breadcrumbs() {
    const pathname = usePathname();

    if (pathname === '/') return null;

    const paths = pathname.split('/').filter(Boolean);

    // Generate breadcrumb items
    const breadcrumbItems = paths.map((path, index) => {
        const href = `/${paths.slice(0, index + 1).join('/')}`;
        const label = path.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

        return {
            label,
            href,
            isLast: index === paths.length - 1
        };
    });

    // JSON-LD Schema
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.label,
            item: `${process.env.NEXT_PUBLIC_APP_URL || 'https://astraveda.com'}${item.href}`
        }))
    };

    return (
        <nav aria-label="Breadcrumb" className="w-full py-3 px-4 md:px-8 bg-slate-50 border-b border-slate-100">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <ol className="flex items-center space-x-2 text-sm text-slate-500 max-w-7xl mx-auto w-full">
                <li>
                    <Link
                        href="/"
                        className="flex items-center hover:text-blue-600 transition-colors"
                        aria-label="Home"
                    >
                        <Home size={16} />
                    </Link>
                </li>
                {breadcrumbItems.map((item, index) => (
                    <Fragment key={item.href}>
                        <li aria-hidden="true" className="text-slate-400">
                            <ChevronRight size={14} />
                        </li>
                        <li>
                            {item.isLast ? (
                                <span className="font-medium text-slate-800" aria-current="page">
                                    {item.label}
                                </span>
                            ) : (
                                <Link
                                    href={item.href}
                                    className="hover:text-blue-600 transition-colors"
                                >
                                    {item.label}
                                </Link>
                            )}
                        </li>
                    </Fragment>
                ))}
            </ol>
        </nav>
    );
}
