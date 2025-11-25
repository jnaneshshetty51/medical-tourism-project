import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AuthProvider from "@/components/AuthProvider";


const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "AstraVeda | World-Class Medical Treatment in India",
    description: "Connect with accredited hospitals in India for affordable, high-quality medical treatment. Get a free treatment plan today.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={inter.className}>
                <AuthProvider>

                    <Header />
                    <main style={{ minHeight: 'calc(100vh - var(--header-height))' }}>
                        {children}
                    </main>
                    <Footer />

                </AuthProvider>
            </body>
        </html>
    );
}
