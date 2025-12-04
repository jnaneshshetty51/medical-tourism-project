import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import ConditionalFooter from "@/components/ConditionalFooter";
import AuthProvider from "@/components/AuthProvider";
import LiveChatWidget from "@/components/chat/LiveChatWidget";
import { OnboardingProvider } from "@/contexts/OnboardingContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import WelcomeModal from "@/components/onboarding/WelcomeModal";
import OnboardingTooltip from "@/components/onboarding/OnboardingTooltip";
import OnboardingProgress from "@/components/onboarding/OnboardingProgress";
import ToastProvider from "@/components/notifications/ToastProvider";
import { LiveChatIndicator } from "@/components/social-proof";


const inter = Inter({
    subsets: ["latin"],
    variable: '--font-inter',
    display: 'swap',
});

export const metadata: Metadata = {
    title: "AstraVeda Global Care | World-Class Medical Treatment in India",
    description: "Connect with accredited hospitals in India for affordable, high-quality medical treatment. Get a free treatment plan today.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.variable} font-sans antialiased`}>
                <AuthProvider>
                    <LanguageProvider>
                        <OnboardingProvider>
                            <Header />
                            <main style={{ minHeight: 'calc(100vh - var(--header-height))' }}>
                                {children}
                            </main>
                            <ConditionalFooter />
                            <LiveChatWidget />
                            <LiveChatIndicator 
                                availableAgents={3}
                                averageResponseTime="< 2 min"
                                position="bottom-right"
                            />
                            <WelcomeModal />
                            <OnboardingTooltip />
                            <OnboardingProgress />
                            <ToastProvider />
                        </OnboardingProvider>
                    </LanguageProvider>
                </AuthProvider>
            </body>
        </html>
    );
}
