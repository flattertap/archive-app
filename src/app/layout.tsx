import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '아카이브',
  description: '콘텐츠 아카이브 시스템',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>
        <header style={{
          borderBottom: '1px solid var(--border)',
          padding: '1rem 0',
          marginBottom: '2rem',
        }}>
          <div className="container">
            <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <a href="/" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                아카이브
              </a>
              <a href="/archives/new" className="btn btn-primary">
                + 새 아카이브
              </a>
            </nav>
          </div>
        </header>
        <main className="container">
          {children}
        </main>
      </body>
    </html>
  );
}
