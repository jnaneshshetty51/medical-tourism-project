import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ConditionalFooter from "@/components/ConditionalFooter";
import AuthProvider from "@/components/AuthProvider";
import LiveChatWidget from "@/components/chat/LiveChatWidget";
import { OnboardingProvider } from "@/contexts/OnboardingContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import LanguageUpdater from "@/components/language/LanguageUpdater";
import WelcomeModal from "@/components/onboarding/WelcomeModal";
import OnboardingTooltip from "@/components/onboarding/OnboardingTooltip";
import OnboardingProgress from "@/components/onboarding/OnboardingProgress";
import ToastProvider from "@/components/notifications/ToastProvider";
import SessionTimeoutHandler from "@/components/SessionTimeoutHandler";



const inter = Inter({
    subsets: ["latin"],
    variable: '--font-inter',
    display: 'swap',
});

export const metadata: Metadata = {
    title: {
        default: "AstraVeda Global Care | World-Class Medical Treatment in India",
        template: "%s | AstraVeda Global Care",
    },
    description: "Connect with accredited hospitals in India for affordable, high-quality medical treatment. Get a free treatment plan today.",
    keywords: ["medical tourism", "India healthcare", "medical treatment India", "JCI accredited hospitals", "NABH hospitals", "affordable healthcare"],
    authors: [{ name: "AstraVeda Global Care" }],
    creator: "AstraVeda Global Care",
    publisher: "AstraVeda Global Care",
    formatDetection: {
        email: false,
        address: false,
        telephone: false,
    },
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://astraveda.com'),
    alternates: {
        canonical: '/',
    },
    openGraph: {
        type: "website",
        locale: "en_US",
        url: process.env.NEXT_PUBLIC_APP_URL || 'https://astraveda.com',
        siteName: "AstraVeda Global Care",
        title: "AstraVeda Global Care | World-Class Medical Treatment in India",
        description: "Connect with accredited hospitals in India for affordable, high-quality medical treatment.",
        images: [
            {
                url: '/images/og-image.jpg',
                width: 1200,
                height: 630,
                alt: 'AstraVeda Global Care',
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "AstraVeda Global Care | World-Class Medical Treatment in India",
        description: "Connect with accredited hospitals in India for affordable, high-quality medical treatment.",
        images: ['/images/twitter-image.jpg'],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    verification: {
        google: process.env.GOOGLE_VERIFICATION,
    },
};

import { OrganizationSchema, WebsiteSchema } from '@/components/seo/JsonLd';
import { GoogleAnalytics } from '@next/third-parties/google';

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.variable} font-sans antialiased`}>
                {process.env.NEXT_PUBLIC_GA_ID && (
                    <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
                )}
                <OrganizationSchema />
                <WebsiteSchema />
                <AuthProvider>
                    <LanguageProvider>
                        <LanguageUpdater />
                        <OnboardingProvider>
                            <Header />
                            <Breadcrumbs />
                            <main style={{ minHeight: 'calc(100vh - var(--header-height))' }}>
                                {children}
                            </main>
                            <ConditionalFooter />
                            <LiveChatWidget />

                            <WelcomeModal />
                            <OnboardingTooltip />
                            <OnboardingProgress />
                            <ToastProvider />
                            <SessionTimeoutHandler />
                        </OnboardingProvider>
                    </LanguageProvider>
                </AuthProvider>
            </body>
        </html>
    );
}
