
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from '@/components/theme-provider'; // Added import

export const metadata: Metadata = {
  title: 'VAIDx - Hospital Management',
  description: 'VAIDx: AI-Powered Hospital Management Software for suggestive diagnosis, data analytics, patient registration, invoicing, pharmacy, and follow-ups.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <ThemeProvider> {/* Added ThemeProvider */}
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
