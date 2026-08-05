import AppShell from '@/components/layout/AppShell';
import './globals.css';

export const metadata = {
  title: 'BBH - Shop Management System',
  description: 'Shop Management web application for Biswas Battery House.',
  icons: {
    icon: '/bbh_icon.svg',
    shortcut: '/bbh_icon.svg',
    apple: '/bbh_icon.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/bbh_icon.svg" type="image/svg+xml" sizes="any" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Bangla:wght@100..800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning className="font-['Plus_Jakarta_Sans','Anek_Bangla',sans-serif] bg-slate-50 text-slate-900 antialiased min-h-screen">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
