import { withAuth } from "next-auth/middleware";

export default withAuth({
    callbacks: {
        authorized: ({ req, token }) => {
            const path = req.nextUrl.pathname;

            // Protect admin routes
            if (path.startsWith("/admin")) {
                return token?.role === "SUPER_ADMIN" || token?.role === "STAFF";
            }

            // Protect patient routes
            if (path.startsWith("/patient")) {
                return token?.role === "PATIENT";
            }

            return true;
        },
    },
});

export const config = {
    matcher: ["/admin/:path*", "/patient/:path*"],
};
