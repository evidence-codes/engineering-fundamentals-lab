import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Engineering Fundamentals Lab', template: '%s · Engineering Fundamentals Lab' },
  description: 'A browser-first environment for building independent engineering skill in TypeScript, Go, Rust and NestJS.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0d1117' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="site-header">
          <Link href="/" className="brand"><span className="brand-mark" aria-hidden>{'{ }'}</span> Engineering Lab</Link>
          <nav aria-label="Primary">
            <Link href="/tracks/typescript">TypeScript</Link>
            <Link href="/tracks/go">Go</Link>
            <Link href="/tracks/rust">Rust</Link>
            <Link href="/tracks/nestjs">NestJS</Link>
            <Link href="/review" className="nav-review">Review</Link>
          </nav>
        </header>
        <div id="main">{children}</div>
      </body>
    </html>
  );
}
