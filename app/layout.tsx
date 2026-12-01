import type { Metadata } from 'next';
import './globals.css';
import { SchoolProvider } from '@/lib/school-store';

export const metadata: Metadata = {
  title: 'Group 10 Academy — Institutional School Management Portal',
  description:
    'Unified institutional school management platform with dedicated secure portals for students, lecturers, and school administrators.',
  openGraph: {
    title: 'Group 10 Academy — Institutional School Management Portal',
    description:
      'Unified institutional school management platform with dedicated secure portals for students, lecturers, and school administrators.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Group 10 Academy — Institutional School Management Portal',
    description:
      'Unified institutional school management platform with dedicated secure portals for students, lecturers, and school administrators.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="min-h-screen bg-surface text-ink antialiased">
        <SchoolProvider>{children}</SchoolProvider>
      </body>
    </html>
  );
}
