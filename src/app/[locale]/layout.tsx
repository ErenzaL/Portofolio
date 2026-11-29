import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PortfolioGuide from "@/components/guide/PortfolioGuide";
import EntranceGate from "@/components/site/EntranceGate";
import SiteHeader from "@/components/site/SiteHeader";
import { routing, type Locale } from "@/i18n/routing";
import { getGuideData } from "@/lib/i18n/guide";
import { localeAlternates, ogLocale, SITE_URL } from "@/lib/i18n/seo";
import { fontVariables } from "../fonts";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(SITE_URL),
    title: t("title"),
    description: t("description"),
    alternates: localeAlternates(locale),
    openGraph: { title: t("ogTitle"), description: t("description"), type: "website", url: `/${locale}`, ...ogLocale(locale) },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default async function LocaleLayout({ children, modal, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, guide] = await Promise.all([getTranslations({ locale, namespace: "nav" }), getGuideData(locale)]);
  return (
    <html lang={locale as Locale} className={fontVariables}>
      <head>
        <link rel="preload" as="fetch" href="/character/manifest.json" crossOrigin="anonymous" />
      </head>
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
        <NextIntlClientProvider>
          <a href="#main" className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
            {t("skip")}
          </a>
          <EntranceGate />
          <SiteHeader />
          {children}
          {modal}
          <PortfolioGuide data={guide} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
