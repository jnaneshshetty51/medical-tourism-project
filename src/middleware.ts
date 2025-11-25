import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        const token = req.nextauth.token;
        const pathname = req.nextUrl.pathname;

        // Redirect to profile completion if profile is not completed
        if (
            token &&
            token.role === 'PATIENT' &&
            !token.profileCompleted &&
            !pathname.startsWith('/complete-profile') &&
            !pathname.startsWith('/api') &&
            !pathname.startsWith('/_next') &&
            pathname !== '/logout'
        ) {
            return NextResponse.redirect(new URL('/complete-profile', req.url));
        }

        return NextResponse.next();
    },
    {
        callbacks: {
            authorized: ({ token, req }) => {
                // Allow access to public pages
                const publicPaths = ['/', '/login', '/signup', '/forgot-password', '/reset-password', '/verify-email', '/thank-you', '/treatments', '/destinations', '/hospitals', '/get-treatment-plan'];
                const isPublicPath = publicPaths.some(path => req.nextUrl.pathname === path || req.nextUrl.pathname.startsWith(path + '/'));

                if (isPublicPath) {
                    return true;
                }

                // Require authentication for protected routes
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
