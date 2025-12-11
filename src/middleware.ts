import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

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
    '/cost-calculator', // Cost calculator is public
    '/treatments/compare', // Treatment comparison is public
    '/hospital/register', // Hospital registration is public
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

const isHospitalRoute = (pathname: string) => pathname.startsWith('/hospital');
const isAdminRoute = (pathname: string) => pathname.startsWith('/admin');
const isPatientRoute = (pathname: string) => pathname.startsWith('/patient');

export default withAuth(
    function middleware(req) {
        const token = req.nextauth.token;
        const { pathname } = req.nextUrl;

        if (token) {
            if (requiresPatientProfile(token, pathname)) {
                return NextResponse.redirect(new URL('/complete-profile', req.url));
            }

            if (token.role === 'HOSPITAL') {
                // Redirect hospital users to dashboard if not on hospital routes or public pages
                if (!isHospitalRoute(pathname) && !isPublicPath(pathname) && !pathname.startsWith('/api') && !pathname.startsWith('/_next')) {
                    return NextResponse.redirect(new URL('/hospital/dashboard', req.url));
                }
            }

            if (token.role === 'PATIENT' && isHospitalRoute(pathname)) {
                return NextResponse.redirect(new URL('/patient/dashboard', req.url));
            }
        }

        return NextResponse.next();
    },
    {
        callbacks: {
            authorized: ({ token, req }) => {
                const pathname = req.nextUrl.pathname;

                if (isPublicPath(pathname)) {
                    return true;
                }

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
