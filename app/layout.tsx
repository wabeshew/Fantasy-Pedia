import './globals.css';
import Link from 'next/link';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'ファンタジーずかん',
  description: '子供のためのファンタジー図鑑',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <header className="site">
          <h1>ファンタジーずかん</h1>
          <nav className="nav">
            <Link href="/">ずかん</Link>
            <Link href="/admin">かんりがめん</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
