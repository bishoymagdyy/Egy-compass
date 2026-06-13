import { Inter, Noto_Serif, Space_Grotesk, JetBrains_Mono, Cairo } from "next/font/google";
import { Suspense } from "react";
import { cookies } from "next/headers";
import "../globals.css";
import Providers from "@/src/providers/Providers";
import { getMessages } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';

/** Same name as next-themes `storageKey`; mirrored to a cookie so SSR can set `light`/`dark` on `<html>` without a blocking `<script>` (React 19 disallows script in the tree). */
const THEME_COOKIE = "egy-compass-theme";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

const cairo = Cairo({
  subsets: ["arabic"],
  variable: "--font-arabic",
});

const notoSerif = Noto_Serif({
  subsets: ["latin"],
  variable: "--font-headline",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-label",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

/* Layout Component */

export const metadata = {
  title: "Egy-Compass Dashboard",
  description: "Advanced Heritage Management System",
};

// Next.js 16: Opt-out of instant validation at the root level to allow 
// the Proxy gatekeeper to handle initial redirects without pre-render collisions.
export const unstable_instant = false

export async function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'ar' }, { locale: 'fr' }];
}

export default async function RootLayout({ children, params }) {
  const { locale } = await params;
  const messages = await getMessages({ locale });
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  const cookieStore = await cookies();
  const themePref = cookieStore.get(THEME_COOKIE)?.value;
  const themeClass = themePref === "light" ? "light" : "dark";

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${inter.variable} ${cairo.variable} ${notoSerif.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased ${themeClass}`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-body">
        <NextIntlClientProvider messages={messages} locale={locale}>
          <Providers>
            <Suspense fallback={<div className="grow animate-pulse bg-surface/50" />}>
              {children}
            </Suspense>
            <div id="datepicker-portal" className="relative z-[9999]" />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
