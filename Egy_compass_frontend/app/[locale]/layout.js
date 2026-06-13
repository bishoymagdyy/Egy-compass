import { Inter, Noto_Serif, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import React from "react";
import "../globals.css";
import Providers from "../../src/providers/Providers";
import { routing } from "../../src/i18n/routing";
import { getMessages, setRequestLocale } from 'next-intl/server';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

const notoSerif = Noto_Serif({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-headline",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-label",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata = {
  title: "Egy-Compass | Egyptian Heritage Tourism",
  description: "Discover the magic of Egypt with guided tours and curated landmarks.",
};

export default async function RootLayout({ children, params }) {
  // In Next.js 15+, params is a Promise that must be awaited
  const resolvedParams = await params;
  const locale = resolvedParams?.locale || "en";
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${inter.variable} ${notoSerif.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // SECURE HOSTNAME REDIRECT
              // Paymob redirects to 127.0.0.1, but cookies/providers require localhost.
              // This runs BEFORE React loads, preventing any black screens or crashes.
              if (window.location.hostname === '127.0.0.1' || window.location.hostname.includes('localtest.me')) {
                var url = new URL(window.location.href);
                url.hostname = 'localhost';
                window.location.replace(url.toString());
              }
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-body" suppressHydrationWarning>
        {/* Suspense boundary required in Next.js 15 for Client Components using
            dynamic hooks (usePathname, useSearchParams) rendered inside a Server layout */}
        <React.Suspense fallback={null}>
          <Providers locale={locale} messages={messages}>
            {children}
          </Providers>
        </React.Suspense>
      </body>
    </html>
  );
}
