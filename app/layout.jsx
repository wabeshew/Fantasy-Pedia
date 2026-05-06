import './globals.css';
import Link from 'next/link';

export const metadata = {
  title: 'ファンタジーずかん',
  description: '子供のためのファンタジー図鑑',
};

export default function RootLayout({ children }) {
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
