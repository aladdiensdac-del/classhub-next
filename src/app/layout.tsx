import type { Metadata } from 'next';
import { Caveat, Inter, Patrick_Hand } from 'next/font/google';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

const caveat = Caveat({
  variable: '--font-caveat',
  weight: ['600', '700'],
  subsets: ['latin'],
});

const patrickHand = Patrick_Hand({
  variable: '--font-patrick-hand',
  weight: ['400'],
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'MyClass XI IPA - SMA Muhammadiyah 1 Sleman',
  description: 'Mading digital, jadwal pelajaran, piket, tugas, kas kelas, dan kotak suara XI IPA SMA Muhammadiyah 1 Sleman.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${inter.variable} ${caveat.variable} ${patrickHand.variable}`}
    >
      <body className="antialiased pb-24 md:pb-10 min-h-screen overflow-x-clip">{children}</body>
    </html>
  );
}
