import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { APP_CONFIG } from "@/config";
import { SUPPORTED_LOCALES, getLocaleDirection, getDictionary, hasLocale } from "@/i18n";
import { AppProviders } from "@/providers";
import "@/styles/globals.css";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = hasLocale(locale) ? locale : "en";
  const dict = await getDictionary(resolvedLocale);

  return {
    title: {
      default: APP_CONFIG.name,
      template: `%s | ${APP_CONFIG.name}`,
    },
    description: dict.metadata.description,
  };
}

export default async function LocaleRootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) {
    notFound();
  }

  const dict = await getDictionary(locale);
  const dir = getLocaleDirection(locale);

  return (
    <html lang={locale} dir={dir} className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AppProviders locale={locale} dictionary={dict}>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
