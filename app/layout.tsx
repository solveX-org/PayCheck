import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import './globals.css';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://usepaycheck.com';
const DESCRIPTION =
  'Check whether a salary offer is competitive for your role and city in the UK, Canada and the US.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'PayCheck – Is your salary offer competitive?',
  description: DESCRIPTION,
  alternates: { canonical: './' }, // resolves per page against metadataBase
  openGraph: {
    title: 'PayCheck – Is your salary offer competitive?',
    description: DESCRIPTION,
    siteName: 'PayCheck',
    type: 'website',
  },
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
  },
};

const GA_ID = process.env.NEXT_PUBLIC_GA_ID; // optional; analytics are off when unset

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem('theme')==='dark'){document.documentElement.classList.add('dark')}}catch(e){}})();`,
          }}
        />
        {GA_ID && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${GA_ID}');`,
              }}
            />
          </>
        )}
      </head>
      <body className={`${manrope.variable} antialiased min-h-screen flex flex-col`} suppressHydrationWarning>
        <Nav />
        <div className="flex-grow">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
