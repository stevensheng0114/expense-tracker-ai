import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
import { Navigation } from '@/components/Navigation';
import { ExpenseProvider } from '@/components/ExpenseProvider';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });

export const metadata: Metadata = {
  title: 'ExpenseAI — Personal Finance Tracker',
  description: 'Track your personal expenses with a clean, modern interface.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geist.variable} font-sans antialiased bg-gray-50`}>
        <ExpenseProvider>
          <Navigation />
          {/* Main content offset for sidebar on desktop */}
          <main className="md:pl-56 min-h-screen pb-20 md:pb-0">
            {children}
          </main>
        </ExpenseProvider>
      </body>
    </html>
  );
}
