import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import "./globals.css";
import AppThemeProvider from "./theme-provider";
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: { default: "Thunderstone", template: "%s · Thunderstone" },
    description: "Thunderstone randomizer, card catalog and searchable rules reference.",
    applicationName: "Thunderstone Assistant",
    appleWebApp: { capable: true, title: "Thunderstone" },
};

export const viewport: Viewport = { themeColor: "#222b38" };

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
            <body>
                <AppRouterCacheProvider>
                    <AppThemeProvider>{children}</AppThemeProvider>
                </AppRouterCacheProvider>
            </body>
        </html>
    );
}
