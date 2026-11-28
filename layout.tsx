import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Sidebar } from '@/components/Sidebar';
import { AuthGuard } from '@/components/AuthGuard';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'RECOM - Sistema Administrativo',
  description: 'Gestão operacional e administrativa da unidade',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${inter.className} bg-slate-950 text-slate-100 flex min-h-screen`}>
        <AuthGuard>
          <Sidebar />
          <main className="flex-1 overflow-y-auto">{children}</main>
        </AuthGuard>
      </body>
    </html>
  );
}