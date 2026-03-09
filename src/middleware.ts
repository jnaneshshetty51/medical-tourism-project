import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { hasRouteAccess } from "@medical-tourism-project/shared-auth";
import { ROLES, type Role } from "@medical-tourism-project/shared-constants";

const PUBLIC_PATHS = [
    '/',
    '/login',
    '/signup',
    '/forgot-password',
    '/reset-password',
    '/verify-email',
    '/thank-you',
    '/treatments',
    '/destinations',
    '/hospitals',
    '/get-treatment-plan',
    '/cost-calculator',
    '/treatments/compare',
    '/hospital/register',
    '/locales',
    '/about',
    '/contact',
    '/faq',
    '/blog',
    '/privacy',
    '/terms',
    '/careers',
    '/success-stories',
    '/auth/callback',
    '/demo',
];

const isPublicPath = (pathname: string) =>
    PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(path + '/'));

const requiresPatientProfile = (token: any, pathname: string) =>
    token &&
    token.role === 'PATIENT' &&
    !token.profileCompleted &&
    !pathname.startsWith('/complete-profile') &&
    !pathname.startsWith('/api') &&
    !pathname.startsWith('/_next') &&
    pathname !== '/logout';

export default withAuth(
    function middleware(req) {
        const token = req.nextauth.token;
        const { pathname } = req.nextUrl;

        // Skip RBAC checks for public paths, API routes (handled separately), and static assets
        if (
            isPublicPath(pathname) ||
            pathname.startsWith('/api') ||
            pathname.startsWith('/_next') ||
            pathname.startsWith('/_static') ||
            pathname.match(/\.(ico|png|jpg|jpeg|svg|gif|webp|css|js|woff|woff2|ttf|eot|json)$/)
        ) {
            return NextResponse.next();
        }

        // Require authentication for protected paths
        if (!token) {
            const loginUrl = new URL('/login', req.url);
            loginUrl.searchParams.set('callbackUrl', pathname);
            return NextResponse.redirect(loginUrl);
        }

        const userRole = token.role as Role;

        // Check if patient profile is completed
        if (requiresPatientProfile(token, pathname)) {
            return NextResponse.redirect(new URL('/complete-profile', req.url));
        }

        // STRICT RBAC: Block access if user doesn't have permission for this route
        if (!hasRouteAccess(pathname, userRole)) {
            // Redirect to appropriate dashboard based on role
            let redirectPath = '/';
            switch (userRole) {
                case ROLES.SUPER_ADMIN:
                case ROLES.STAFF:
                    redirectPath = '/admin/dashboard';
                    break;
                case ROLES.HOSPITAL:
                    redirectPath = '/hospital/dashboard';
                    break;
                case ROLES.PATIENT:
                    redirectPath = '/patient/dashboard';
                    break;
                case ROLES.DOCTOR:
                    redirectPath = '/doctor/dashboard';
                    break;
            }

            // Log unauthorized access attempt
            console.warn(
                `[RBAC] Unauthorized access attempt: User ${token.email} (${userRole}) tried to access ${pathname}`
            );

            return NextResponse.redirect(new URL(redirectPath, req.url));
        }

        return NextResponse.next();
    },
    {
        callbacks: {
            authorized: ({ token, req }) => {
                const pathname = req.nextUrl.pathname;

                // Public paths don't require authentication
                if (isPublicPath(pathname)) {
                    return true;
                }

                // API routes are handled separately in API route handlers
                if (pathname.startsWith('/api')) {
                    return true; // Let API routes handle their own auth
                }

                // All other paths require authentication
                return !!token;
            },
        },
    }
);

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
};
