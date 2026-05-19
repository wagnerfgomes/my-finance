'use client';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import dynamic from 'next/dynamic';
import { Theme } from '@radix-ui/themes';
import { Toaster } from 'sonner';
import { AuthContextProvider } from './contexts/AuthContext';


const TitleBar = dynamic(() => import('@/app/components/titleBar'), {
    ssr: false,
});

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
});

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
});

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="pt-br"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
            <body className="min-h-full flex flex-col bg-abyss-900">
                <TitleBar />
                <Theme
                    className="min-h-full flex flex-col flex-1"
                    appearance="dark"
                    accentColor="indigo">
                    <Toaster />
                    <AuthContextProvider>{children}</AuthContextProvider>
                </Theme>
            </body>
        </html>
    );
}
