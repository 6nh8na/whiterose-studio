import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'White Rose Studio — Creativity is our key to impact',
  description: 'استوديو إبداعي متخصص في التصميم الجرافيكي، المونتاج، وكتابة المحتوى التسويقي.',
  keywords: ['white rose studio', 'تصميم', 'مونتاج', 'محتوى', 'استوديو إبداعي'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
