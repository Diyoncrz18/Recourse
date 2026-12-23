import type { Metadata } from 'next';
import { Geist, Instrument_Serif } from 'next/font/google';
import './globals.css';

const geist = Geist({ variable: '--font-geist', subsets: ['latin'] });
const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif', subsets: ['latin'], weight: '400', style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  title: { default: 'Recourse', template: '%s | Recourse' },
  description: 'Agen AI yang mengejar ganti rugi paket hilang sampai dana seller kembali.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id" className={`${geist.variable} ${instrumentSerif.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
